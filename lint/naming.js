// Règles de nommage du projet, chargées par oxlint (voir ARCHITECT.md, « Nommage »).
import { basename } from 'node:path'

const STYLES = {
  camelCase: /^(_+|_?[a-z][a-zA-Z0-9]*)$/,
  PascalCase: /^[A-Z][a-zA-Z0-9]*$/,
  NOM_DE_CONSTANTE: /^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$/,
  'kebab-case': /^[a-z0-9]+(-[a-z0-9]+)*$/,
}

/** Appels dont le résultat se nomme comme un composant. */
const COMPONENT_FACTORIES = new Set(['createContext', 'forwardRef', 'lazy', 'memo'])

const unwrap = (node) =>
  node?.type === 'TSAsExpression' || node?.type === 'TSSatisfiesExpression' ? unwrap(node.expression) : node

const isFunction = (node) => node?.type === 'ArrowFunctionExpression' || node?.type === 'FunctionExpression'

/** Valeur écrite en dur : littéral, ou tableau et objet faits seulement de littéraux. */
function isHardCoded(node) {
  const value = unwrap(node)
  switch (value?.type) {
    case 'Literal':
      return true
    case 'TemplateLiteral':
      return value.expressions.length === 0
    case 'UnaryExpression':
      return isHardCoded(value.argument)
    case 'BinaryExpression':
      return isHardCoded(value.left) && isHardCoded(value.right)
    case 'ArrayExpression':
      return value.elements.length > 0 && value.elements.every(isHardCoded)
    case 'ObjectExpression':
      return value.properties.length > 0 && value.properties.every((p) => p.type === 'Property' && isHardCoded(p.value))
    default:
      return false
  }
}

function isJsx(node) {
  const value = unwrap(node)
  if (value?.type === 'ConditionalExpression') return isJsx(value.consequent) || isJsx(value.alternate)
  if (value?.type === 'LogicalExpression') return isJsx(value.right)
  return value?.type === 'JSXElement' || value?.type === 'JSXFragment'
}

/** Cherche un `return <jsx>` sans entrer dans les fonctions imbriquées. */
function hasJsxReturn(node) {
  if (!node || typeof node.type !== 'string') return false
  if (node.type === 'ReturnStatement') return isJsx(node.argument)
  if (isFunction(node) || node.type === 'FunctionDeclaration') return false
  return Object.entries(node)
    .filter(([key]) => key !== 'parent')
    .some(([, child]) => (Array.isArray(child) ? child.some(hasJsxReturn) : hasJsxReturn(child)))
}

const returnsJsx = (fn) => (fn.body?.type === 'BlockStatement' ? hasJsxReturn(fn.body) : isJsx(fn.body))

const isTopLevel = (node) =>
  node.parent?.type === 'Program' ||
  (node.parent?.type.startsWith('Export') && node.parent.parent?.type === 'Program')

const names = {
  create(context) {
    const file = basename(context.filename)
    let needsPascalFile = false

    const check = (node, ...styles) => {
      if (!styles.some((style) => STYLES[style].test(node.name))) {
        context.report({ node, message: `« ${node.name} » doit être en ${styles.join(' ou ')}.` })
      }
    }

    const checkFunction = (id, fn, topLevel) => {
      if (topLevel && returnsJsx(fn)) {
        needsPascalFile = true
        check(id, 'PascalCase')
      } else if (topLevel && file.endsWith('.tsx')) {
        // Un composant peut renvoyer autre chose que du JSX (`children`, `null`, un appel).
        if (STYLES.PascalCase.test(id.name)) needsPascalFile = true
        check(id, 'camelCase', 'PascalCase')
      } else check(id, 'camelCase')
    }

    const checkVariable = (node) => {
      const { id, init, parent } = node
      if (id.type === 'ArrayPattern') {
        for (const element of id.elements) if (element?.type === 'Identifier') check(element, 'camelCase')
      }
      if (id.type !== 'Identifier') return
      const value = unwrap(init)
      const topLevelConst = parent.kind === 'const' && isTopLevel(parent)

      if (isFunction(value)) checkFunction(id, value, topLevelConst)
      else if (value?.type === 'ClassExpression') check(id, 'PascalCase')
      else if (value?.type === 'CallExpression' && COMPONENT_FACTORIES.has(value.callee.name)) check(id, 'PascalCase')
      else if (topLevelConst && isHardCoded(value)) check(id, 'NOM_DE_CONSTANTE')
      else if (topLevelConst) check(id, 'camelCase', 'NOM_DE_CONSTANTE')
      else check(id, 'camelCase')
    }

    const checkParams = (node) => {
      for (const param of node.params) {
        const target = param.type === 'AssignmentPattern' ? param.left : (param.argument ?? param)
        if (target.type === 'Identifier') check(target, 'camelCase')
      }
    }

    const checkKey = (node) => {
      if (!node.computed && node.key.type === 'Identifier') check(node.key, 'camelCase')
    }

    const checkType = (node) => check(node.id ?? node.name, 'PascalCase')

    return {
      VariableDeclarator: checkVariable,
      FunctionDeclaration(node) {
        if (node.id) checkFunction(node.id, node, isTopLevel(node))
        checkParams(node)
      },
      FunctionExpression: checkParams,
      ArrowFunctionExpression: checkParams,
      ClassDeclaration(node) {
        needsPascalFile = true
        if (node.id) check(node.id, 'PascalCase')
      },
      Property(node) {
        // Les noms lus dans un objet existant ne sont pas les nôtres.
        if (node.parent.type !== 'ObjectExpression' || node.shorthand) return
        // Remplacer un composant ou une classe (dans un faux module) garde son nom.
        const value = node.value
        const replacesType = value.type === 'ClassExpression' || (isFunction(value) && returnsJsx(value))
        if (!node.method && replacesType) return
        checkKey(node)
      },
      MethodDefinition: checkKey,
      PropertyDefinition: checkKey,
      TSPropertySignature: checkKey,
      TSMethodSignature: checkKey,
      TSTypeAliasDeclaration: checkType,
      TSInterfaceDeclaration: checkType,
      TSTypeParameter: checkType,
      'Program:exit'(node) {
        const stem = file.split('.')[0]
        // Un test porte le nom du fichier qu'il teste.
        const styles = file.includes('.test.')
          ? ['kebab-case', 'PascalCase']
          : [needsPascalFile ? 'PascalCase' : 'kebab-case']
        if (!styles.some((style) => STYLES[style].test(stem))) {
          context.report({ node, message: `Le fichier « ${file} » doit être nommé en ${styles.join(' ou ')}.` })
        }
      },
    }
  },
}

export default { meta: { name: 'naming' }, rules: { names } }
