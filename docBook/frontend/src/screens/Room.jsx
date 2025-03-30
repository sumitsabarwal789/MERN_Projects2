import React, { useState, useCallback, useEffect, useRef } from "react";
import { useSocket } from "../context/UserContext";
import peer from "../service/peer";
import Loader from "../utilities/Loader";
import { HiSpeakerXMark } from "react-icons/hi2";
import { HiSpeakerWave } from "react-icons/hi2";
import { useLocation, useParams } from "react-router";

export default function Room() {
  const location = useLocation();
  const params = useParams();
  const socket = useSocket();
  const [remoteSocketId, setRemoteSocketId] = useState(null);
  const [myStream, setMyStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isdisabled, setIsDisabled] = useState(false);
  const myVideoRef = useRef();
  const remoteVideoRef = useRef();
  const [isMuted, setIsMuted] = useState(false);
  const [isCallEnded, setIsCallEnded] = useState(false);
  const [isStreamSent, setIsStreamSent] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [isCallAccepted, setIsCallAccepted] = useState(false);

  // Get the joining code from location state or URL params
  const roomCode = location.state?.code || params.joiningCode || "";

  useEffect(() => {
    // Store the code in session storage as a backup
    if (roomCode) {
      sessionStorage.setItem("currentRoomCode", roomCode);
    }
  }, [roomCode]);

  // If no code in state or params, try to get from session storage
  const joinCode = roomCode || sessionStorage.getItem("currentRoomCode") || "";

  const toggleMute = () => {
    if (myStream) {
      myStream.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsMuted((prev) => !prev);
    }
  };

  // Copy joining code to clipboard
  const copyCodeToClipboard = () => {
    if (joinCode) {
      navigator.clipboard.writeText(joinCode).then(
        () => {
          setCodeCopied(true);
          setTimeout(() => setCodeCopied(false), 2000);
        },
        (err) => {
          console.error("Failed to copy code: ", err);
        }
      );
    }
  };

  useEffect(() => {
    if (myStream && myVideoRef.current) {
      myVideoRef.current.srcObject = myStream;
    }
  }, [myStream]);

  useEffect(() => {
    if (remoteStream && remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  const handleUserJoined = useCallback(({ email, id }) => {
    console.log(`Email ${email} joined room`);
    setRemoteSocketId(id);
  }, []);

  const handleCallUser = useCallback(async () => {
    try {
      setIsLoading(true); // Start loading
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true,
      });
      setMyStream(stream);
      const offer = await peer.getOffer();
      socket.emit("user:call", { to: remoteSocketId, offer });
    } catch (error) {
      console.error("Error getting user media:", error);
    } finally {
      setIsLoading(false); // Stop loading
    }
  }, [remoteSocketId, socket]);

  const handleIncomingCall = useCallback(
    async ({ from, offer }) => {
      try {
        setIsLoading(true); // Start loading
        setRemoteSocketId(from);
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: true,
        });
        setMyStream(stream);
        console.log(`Incoming Call`, from, offer);
        const ans = await peer.getAnswer(offer);
        socket.emit("call:accepted", { to: from, ans });
      } catch (error) {
        console.error("Error handling incoming call:", error);
      } finally {
        setIsLoading(false); // Stop loading
      }
    },
    [socket]
  );

  const sendStreams = useCallback(() => {
    if (myStream) {
      for (const track of myStream.getTracks()) {
        peer.peer.addTrack(track, myStream);
      }
    }
    setIsStreamSent(true);
  }, [myStream]);

  const handleCallAccepted = useCallback(
    ({ from, ans }) => {
      peer.setLocalDescription(ans);
      console.log("Call Accepted!");
      sendStreams();
      setIsDisabled(true);
      setIsCallAccepted(true);
    },
    [sendStreams]
  );

  const handleNegoNeeded = useCallback(async () => {
    const offer = await peer.getOffer();
    socket.emit("peer:nego:needed", { offer, to: remoteSocketId });
  }, [remoteSocketId, socket]);

  useEffect(() => {
    if (!peer.peer) return;

    peer.peer.addEventListener("negotiationneeded", handleNegoNeeded);

    return () => {
      if (peer.peer) {
        peer.peer.removeEventListener("negotiationneeded", handleNegoNeeded);
      }
    };
  }, [handleNegoNeeded]);

  const handleNegoNeedIncoming = useCallback(
    async ({ from, offer }) => {
      const ans = await peer.getAnswer(offer);
      socket.emit("peer:nego:done", { to: from, ans });
    },
    [socket]
  );

  const handleNegoNeedFinal = useCallback(async ({ ans }) => {
    await peer.setLocalDescription(ans);
  }, []);

  useEffect(() => {
    if (!peer.peer) return;

    const handleTrack = (ev) => {
      console.log("GOT TRACKS!!");
      setRemoteStream(ev.streams[0]);
    };

    peer.peer.addEventListener("track", handleTrack);

    return () => {
      peer.peer.removeEventListener("track", handleTrack);
    };
  }, []);

  const handleEndCall = () => {
    try {
      if (myStream) {
        myStream.getTracks().forEach((track) => track.stop());
        setMyStream(null);
      }

      if (remoteStream) {
        remoteStream.getTracks().forEach((track) => track.stop());
        setRemoteStream(null);
      }

      if (peer?.peer) {
        peer.peer.ontrack = null; // Remove event listener
        peer.endCall();
      }

      if (socket?.connected && remoteSocketId) {
        socket.emit("call:end", { to: remoteSocketId });
      }

      setRemoteSocketId(null);
      setIsCallEnded(true);
      setIsStreamSent(false);
      setIsDisabled(false);
      setIsCallAccepted(false);
    } catch (error) {
      console.error("Error ending call:", error);
    }
  };

  useEffect(() => {
    socket.on("user:joined", handleUserJoined);
    socket.on("incomming:call", handleIncomingCall);
    socket.on("call:accepted", handleCallAccepted);
    socket.on("peer:nego:needed", handleNegoNeedIncoming);
    socket.on("peer:nego:final", handleNegoNeedFinal);
    socket.on("call:ended", handleEndCall);
    socket.on("pong", () =>
      console.log("Received pong from server - connection alive")
    );

    // Set up ping/pong to verify socket connection
    const pingInterval = setInterval(() => {
      if (socket?.connected) {
        socket.emit("ping");
      }
    }, 15000);

    return () => {
      socket.off("user:joined", handleUserJoined);
      socket.off("incomming:call", handleIncomingCall);
      socket.off("call:accepted", handleCallAccepted);
      socket.off("peer:nego:needed", handleNegoNeedIncoming);
      socket.off("peer:nego:final", handleNegoNeedFinal);
      socket.off("call:ended", handleEndCall);
      socket.off("pong");
      clearInterval(pingInterval);
    };
  }, [
    socket,
    handleUserJoined,
    handleIncomingCall,
    handleCallAccepted,
    handleNegoNeedIncoming,
    handleNegoNeedFinal,
    handleEndCall,
  ]);

  return (
    <div className="bg-gray-900 text-white pt-20 px-4 lg:px-40 h-full">
      <h1 className="text-3xl font-bold text-center mb-6 mt-3 bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
        Live Consultancy
      </h1>
      <section>
        <h4 className="text-start my-5 text-md">
          <span className="text-xl text-green-600 font-bold">Status: </span>{" "}
          {remoteSocketId ? "Connected" : "Waiting for the Doctor toJoin"}
        </h4>

        {/* Joining Code Card */}
        <div className="bg-gray-800 rounded-lg p-4 my-6 border border-gray-700">
          <h3 className="text-sm font-semibold mb-2">Joining Code</h3>
          <div className="flex items-center">
            <div className="bg-gray-900 p-3 rounded-md font-mono text-xs text-green-400 flex-grow">
              {joinCode || "No code available"}
            </div>
            <button
              onClick={copyCodeToClipboard}
              className="ml-3 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-xs"
              disabled={!joinCode}
            >
              {codeCopied ? "Copied!" : "Copy Code"}
            </button>
          </div>
          <p className="text-gray-400 text-sm mt-2">
            Share this code with the doctor so they can join your consultation.
          </p>
        </div>

        {/* Loading Indicator */}
        {isLoading && (
          <div className="text-center text-yellow-400 my-4 text-lg">
            Loading... Please wait.
          </div>
        )}

        <div className="flex flex-col lg:flex-row w-full justify-between mt-10 lg:space-x-6">
          {/* My Stream */}
          <div className="flex flex-col items-center space-y-2 w-full max-w-[640px]">
            <h1 className="text-center pt-5  pb-3 text-2xl font-semibold">
              My Stream
            </h1>
            <video
              ref={myVideoRef}
              autoPlay
              className="h-[360px] w-full max-w-[640px] rounded-2xl "
            />
            <div className="flex space-x-5 mt-2 py-5">
              <button
                className="text-white bg-gray-700 p-2 rounded-md"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute audio" : "Mute audio"}
              >
                {isMuted ? <HiSpeakerXMark /> : <HiSpeakerWave />}
              </button>
              <button
                className={`text-white px-3 py-1 rounded-md ${
                  isCallEnded ? "bg-gray-500 cursor-not-allowed" : "bg-red-500"
                }`}
                onClick={handleEndCall}
                aria-label="End call"
                disabled={isCallEnded}
              >
                {isCallEnded ? "Call Ended" : "End Call"}
              </button>
            </div>
          </div>

          {/* Remote Stream */}
          <div className="flex flex-col items-center space-y-2 w-full max-w-[640px] mt-5 md:mt-0">
            <h1 className="text-center text-2xl pb-3 font-semibold">
              Remote Stream
            </h1>
            <video
              ref={remoteVideoRef}
              autoPlay
              className="h-[360px] w-full max-w-[640px] rounded-xl"
            />
          </div>
        </div>

        <div className=" py-6 space-x-4">
          {myStream && (
            <button
              className={` text-white rounded-md px-2 py-1 ${
                isStreamSent
                  ? "bg-gray-500 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700"
              }`}
              onClick={sendStreams}
              disabled={isLoading || isStreamSent}
            >
              {isLoading ? <Loader /> : "Send Stream"}
            </button>
          )}
          {remoteSocketId && (
            <button
              className={` text-white rounded-md px-2 py-1 ${
                isdisabled
                  ? "bg-gray-500 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700"
              }`}
              onClick={handleCallUser}
              disabled={isLoading || isdisabled}
            >
              {isLoading ? <Loader /> : "Call"}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
