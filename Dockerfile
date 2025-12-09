From node:lts-alpine

WORKDIR /app

COPY . .

RUN npm install -g vite
RUN npm install react-icons --save
RUN npm i @atlaskit/pragmatic-drag-and-drop

EXPOSE 8080

CMD ["npm", "run", "dev"]
# CMD [ "npm", "init", "vite" ]
