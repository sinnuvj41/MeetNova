import { useCallback, useEffect, useRef, useState } from "react";
import socket from "../socket";

const ICE_SERVERS = [
  {
    urls: "stun:stun.l.google.com:19302"
  }
];

export default function useWebRTC(roomId, userName, localStream) {
  const peersRef = useRef({});
  const pendingCandidatesRef = useRef({});
  const joinedRoomRef = useRef("");
  const localStreamRef = useRef(null);

  const [remoteStreams, setRemoteStreams] = useState([]);

  useEffect(() => {
    localStreamRef.current = localStream;

    Object.values(peersRef.current).forEach((peer) => {
      const senders = peer.getSenders();

      localStream?.getTracks().forEach((track) => {
        const sender = senders.find((item) => item.track?.kind === track.kind);

        if (sender) {
          sender.replaceTrack(track);
        } else {
          peer.addTrack(track, localStream);
        }
      });
    });
  }, [localStream]);

  const removePeer = useCallback((socketId) => {
    const peer = peersRef.current[socketId];

    if (peer) {
      peer.close();
      delete peersRef.current[socketId];
    }

    delete pendingCandidatesRef.current[socketId];

    setRemoteStreams((prev) => prev.filter((item) => item.id !== socketId));
  }, []);

  const addRemoteStream = useCallback((socketId, stream, name = "Guest") => {
    if (!stream) return;

    setRemoteStreams((prev) => {
      const exists = prev.some((item) => item.id === socketId);

      if (exists) {
        return prev.map((item) =>
          item.id === socketId ? { ...item, stream, name } : item
        );
      }

      return [
        ...prev,
        {
          id: socketId,
          stream,
          name
        }
      ];
    });
  }, []);

  const addPendingCandidates = useCallback(async (socketId) => {
    const peer = peersRef.current[socketId];

    if (!peer) return;

    const candidates = pendingCandidatesRef.current[socketId] || [];

    for (const candidate of candidates) {
      try {
        await peer.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.warn("Skipped ICE candidate:", error);
      }
    }

    pendingCandidatesRef.current[socketId] = [];
  }, []);

  const createPeer = useCallback(
    (targetSocketId, targetName = "Guest") => {
      if (peersRef.current[targetSocketId]) {
        return peersRef.current[targetSocketId];
      }

      const peer = new RTCPeerConnection({
        iceServers: ICE_SERVERS
      });

      const activeStream = localStreamRef.current;

      if (activeStream) {
        activeStream.getTracks().forEach((track) => {
          peer.addTrack(track, activeStream);
        });
      }

      peer.ontrack = (event) => {
        const [remoteStream] = event.streams;
        addRemoteStream(targetSocketId, remoteStream, targetName);
      };

      peer.onicecandidate = (event) => {
        if (!event.candidate) return;

        socket.emit("ice-candidate", {
          roomId,
          target: targetSocketId,
          candidate: event.candidate
        });
      };

      peer.onconnectionstatechange = () => {
        if (
          peer.connectionState === "failed" ||
          peer.connectionState === "closed" ||
          peer.connectionState === "disconnected"
        ) {
          removePeer(targetSocketId);
        }
      };

      peersRef.current[targetSocketId] = peer;
      return peer;
    },
    [roomId, addRemoteStream, removePeer]
  );

  const createOfferForUser = useCallback(
    async (socketId, targetName = "Guest") => {
      try {
        const peer = createPeer(socketId, targetName);

        if (peer.signalingState !== "stable") return;

        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);

        socket.emit("offer", {
          roomId,
          target: socketId,
          sdp: offer
        });
      } catch (error) {
        console.error("Create offer failed:", error);
      }
    },
    [roomId, createPeer]
  );

  useEffect(() => {
    if (!roomId || !localStream) return;

    socket.connect();

    if (joinedRoomRef.current !== roomId) {
      socket.emit("join-room", {
        roomId,
        userName: userName || "Guest"
      });

      joinedRoomRef.current = roomId;
    }

    const handleExistingUsers = async (users = []) => {
      for (const user of users) {
        const socketId = typeof user === "string" ? user : user.socketId;
        const name = typeof user === "string" ? "Guest" : user.userName;

        if (socketId) {
          await createOfferForUser(socketId, name);
        }
      }
    };

    const handleUserJoined = async ({ socketId, userName: joinedUserName }) => {
      if (!socketId || peersRef.current[socketId]) return;

      await createOfferForUser(socketId, joinedUserName || "Guest");
    };

    const handleOffer = async ({ from, sdp, userName: senderName }) => {
      try {
        if (!from || !sdp) return;

        const peer = createPeer(from, senderName || "Guest");

        if (peer.signalingState !== "stable") return;

        await peer.setRemoteDescription(new RTCSessionDescription(sdp));
        await addPendingCandidates(from);

        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);

        socket.emit("answer", {
          roomId,
          target: from,
          sdp: answer
        });
      } catch (error) {
        console.error("Handle offer failed:", error);
      }
    };

    const handleAnswer = async ({ from, sdp }) => {
      try {
        const peer = peersRef.current[from];

        if (!peer || !sdp) return;
        if (peer.signalingState !== "have-local-offer") return;

        await peer.setRemoteDescription(new RTCSessionDescription(sdp));
        await addPendingCandidates(from);
      } catch (error) {
        console.error("Handle answer failed:", error);
      }
    };

    const handleIceCandidate = async ({ from, candidate }) => {
      if (!from || !candidate) return;

      const peer = peersRef.current[from];

      if (!peer || !peer.remoteDescription) {
        if (!pendingCandidatesRef.current[from]) {
          pendingCandidatesRef.current[from] = [];
        }

        pendingCandidatesRef.current[from].push(candidate);
        return;
      }

      try {
        await peer.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.warn("ICE candidate add failed:", error);
      }
    };

    const handleUserLeft = (socketId) => {
      removePeer(socketId);
    };

    socket.on("existing-users", handleExistingUsers);
    socket.on("user-joined", handleUserJoined);
    socket.on("offer", handleOffer);
    socket.on("answer", handleAnswer);
    socket.on("ice-candidate", handleIceCandidate);
    socket.on("user-left", handleUserLeft);

    return () => {
      socket.off("existing-users", handleExistingUsers);
      socket.off("user-joined", handleUserJoined);
      socket.off("offer", handleOffer);
      socket.off("answer", handleAnswer);
      socket.off("ice-candidate", handleIceCandidate);
      socket.off("user-left", handleUserLeft);
    };
  }, [
    roomId,
    userName,
    localStream,
    createPeer,
    createOfferForUser,
    addPendingCandidates,
    removePeer
  ]);

  useEffect(() => {
    return () => {
      Object.values(peersRef.current).forEach((peer) => peer.close());

      peersRef.current = {};
      pendingCandidatesRef.current = {};
      joinedRoomRef.current = "";
      setRemoteStreams([]);
    };
  }, []);

  return {
    remoteStreams
  };
}