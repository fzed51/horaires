# Firebase Local Emulator Suite (Auth + Firestore).
# Firestore demande Node 22+ et JDK 25+ : Node vient de l'image officielle,
# le JDK de l'image Temurin.
FROM eclipse-temurin:25-jre

COPY --from=node:24-bookworm-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:24-bookworm-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
 && npm install -g firebase-tools@16.0.1 \
 && npm cache clean --force

WORKDIR /srv
COPY firebase.json entrypoint.sh ./
RUN chmod +x entrypoint.sh

EXPOSE 4000 4400 4500 8080 9099
ENTRYPOINT ["./entrypoint.sh"]
