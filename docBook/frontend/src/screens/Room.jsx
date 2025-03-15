import React, { useState, useCallback, useEffect, useRef } from "react";
import { useSocket } from "../context/UserContext";
import peer from "../service/peer";
import Loader from "../utilities/Loader";
import { HiSpeakerXMark } from "react-icons/hi2";
import { HiSpeakerWave } from "react-icons/hi2";

export default function Room() {
  const socket = useSocket();
  const [remoteSocketId, setRemoteSocketId] = useState(null);
  const [myStream, setMyStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isdisabled, setIsDisabled] = useState(false);
  const myVideoRef = useRef();
  const remoteVideoRef = useRef();
  const [isMuted, setIsMuted] = useState(false);

  const toggleMute = () => {
    if (myStream) {
      myStream.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsMuted((prev) => !prev);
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
  }, [myStream]);

  const handleCallAccepted = useCallback(
    ({ from, ans }) => {
      peer.setLocalDescription(ans);
      console.log("Call Accepted!");
      sendStreams();
      setIsDisabled(true);
    },
    [sendStreams]
  );

  const handleNegoNeeded = useCallback(async () => {
    const offer = await peer.getOffer();
    socket.emit("peer:nego:needed", { offer, to: remoteSocketId });
  }, [remoteSocketId, socket]);

  useEffect(() => {
    peer.peer.addEventListener("negotiationneeded", handleNegoNeeded);
    return () => {
      peer.peer.removeEventListener("negotiationneeded", handleNegoNeeded);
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
    peer.peer.addEventListener("track", (ev) => {
      console.log("GOT TRACKS!!");
      setRemoteStream(ev.streams[0]);
    });
  }, []);

  useEffect(() => {
    socket.on("user:joined", handleUserJoined);
    socket.on("incomming:call", handleIncomingCall);
    socket.on("call:accepted", handleCallAccepted);
    socket.on("peer:nego:needed", handleNegoNeedIncoming);
    socket.on("peer:nego:final", handleNegoNeedFinal);

    return () => {
      socket.off("user:joined", handleUserJoined);
      socket.off("incomming:call", handleIncomingCall);
      socket.off("call:accepted", handleCallAccepted);
      socket.off("peer:nego:needed", handleNegoNeedIncoming);
      socket.off("peer:nego:final", handleNegoNeedFinal);
    };
  }, [
    socket,
    handleUserJoined,
    handleIncomingCall,
    handleCallAccepted,
    handleNegoNeedIncoming,
    handleNegoNeedFinal,
  ]);

  return (
    <div className="bg-gray-900 text-white pt-20 px-4 lg:px-40   h-full">
      <h1 className="text-center font-bold text-3xl">Live Consultancy</h1>
      <section>
        <h4 className=" text-start my-10 text-md">
          <span className="text-xl text-green-600 font-bold">Status: </span>{" "}
          {remoteSocketId ? "Connected" : "No one in room"}
        </h4>

        {/* Loading Indicator */}
        {isLoading && (
          <div className="text-center text-yellow-400 my-4 text-lg">
            Loading... Please wait.
          </div>
        )}

        <div className="flex flex-col lg:flex-row w-full justify-between mt-10 lg:space-x-6">
          <div className="flex justify-center flex-col space-y-2 bg-black rounded-lg border border-gray-700  shadow-gray-700 shadow-md items-center">
            <h1 className="text-center pt-5 text-2xl">My Stream</h1>
            <video
              ref={myVideoRef}
              autoPlay
              className="h-[360px] w-[500px] md:w-[650px] lg:w-[400px] bg-black rounded-xl "
            />
            <button
              className=" text-white rounded-md lg:pl-3 pb-3"
              onClick={toggleMute}
            >
              {isMuted ? <HiSpeakerXMark /> : <HiSpeakerWave />}
            </button>
          </div>
          <div className="flex flex-col bg-black justify-center space-y-2 mt-6 lg:mt-0 border border-gray-700 shadow-gray-700 shadow-md items-center">
            <h1 className="text-center text-2xl pt-5">Remote Stream</h1>
            <video
              ref={remoteVideoRef}
              autoPlay
              className="h-[370px] w-[500px] md:w-[650px] lg:w-[400px] bg-black rounded-xl pb-10"
            />
          </div>
        </div>

        <div className=" py-6 space-x-4">
          {myStream && (
            <button
              className="bg-green-600 hover:bg-green-700 text-white rounded-md px-2 py-1"
              onClick={sendStreams}
              disabled={isLoading}
            >
              {isLoading ? <Loader /> : "Send Stream"}
            </button>
          )}
          {remoteSocketId && (
            <button
              className={`bg-green-600 hover:bg-green-700 text-white rounded-md px-2 py-1 ${
                isdisabled ? "opacity-50 cursor-not-allowed" : ""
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
