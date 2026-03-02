import { useEffect } from "react";

export const Receiver = () => {
  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080");
    let pc: RTCPeerConnection | null = null;

    socket.onopen = () => {
      socket.send(JSON.stringify({ type: "receiver" }));
    };

    socket.onmessage = async (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "createOffer") {
        pc = new RTCPeerConnection();

        pc.onicecandidate = (e) => {
          if (!e.candidate) return;
          socket?.send(
            JSON.stringify({
              type: "iceCandidate",
              candidate: e.candidate,
            }),
          );
        };

        pc.ontrack = (e) => {
          const video = document.createElement("video");
          video.srcObject = new MediaStream([e.track]);
          video.autoplay = true;
          document.getElementById("receiver-container")?.append(video);
        };

        await pc.setRemoteDescription(message.sdp);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        socket.send(
          JSON.stringify({
            type: "createAnswer",
            sdp: answer,
          }),
        );
      }
      if (message.type === "iceCandidate") {
        pc?.addIceCandidate(message.candidate);
      }
    };
  }, []);

  return (
    <>
      receriver
      <div id="receiver-container" />
    </>
  );
};
