import { useEffect, useState } from "react";

export const Sender = () => {
  const [socket, setSocket] = useState<WebSocket | null>(null);

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080");
    socket.onopen = () => {
      socket.send(JSON.stringify({ type: "sender" }));
    };
    setSocket(socket);
  }, []);

  async function sendVideo() {
    if (!socket) {
      return;
    }
    const pc = new RTCPeerConnection();

    pc.onnegotiationneeded = async () => {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.send(JSON.stringify({ type: "createOffer", sdp: offer }));
    };

    pc.onicecandidate = (event) => {
      if (!event.candidate) return;
      socket?.send(
        JSON.stringify({ type: "iceCandidate", candidate: event.candidate }),
      );
    };

    socket.onmessage = async (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "createAnswer") {
        await pc.setRemoteDescription(message.sdp);
      }
      if (message.type === "iceCandidate") {
        await pc.addIceCandidate(message.candidate);
      }
    };

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });
    pc.addTrack(stream.getVideoTracks()[0]);
  }

  return (
    <>
      sender
      <button onClick={sendVideo}>Send Video</button>
    </>
  );
};
