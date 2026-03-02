import { WebSocket, WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 8080 });

let senderSocket: null | WebSocket = null;
let receiverSocket: null | WebSocket = null;

wss.on("connection", (socket) => {
  socket.on("message", (data) => {
    const message = JSON.parse(data.toString());

    if (message.type == "sender") {
      console.log("sender set");
      senderSocket = socket;
    } else if (message.type == "receiver") {
      console.log("receiver set");
      receiverSocket = socket;
    } else if (message.type == "createOffer") {
      console.log("offer created");
      receiverSocket?.send(
        JSON.stringify({ type: "createOffer", sdp: message.sdp }),
      );
    } else if (message.type == "createAnswer") {
      console.log("answer created");
      senderSocket?.send(
        JSON.stringify({ type: "createAnswer", sdp: message.sdp }),
      );
    } else if (message.type === "iceCandidate") {
      const target = socket === senderSocket ? receiverSocket : senderSocket;
      target?.send(
        JSON.stringify({ type: "iceCandidate", candidate: message.candidate }),
      );
    }
  });

  socket.on("close", () => {
    if (socket === senderSocket) senderSocket = null;
    if (socket === receiverSocket) receiverSocket = null;
  });
});
