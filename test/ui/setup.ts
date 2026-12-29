import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom n'ouvre ni ne ferme les <dialog>.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}
HTMLDialogElement.prototype.close = function () {
  this.open = false
  this.dispatchEvent(new Event('close'))
}

afterEach(() => {
  cleanup()
  location.hash = ''
})
