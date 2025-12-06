import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

function LandingPage() {
  const [roomId, setRoomId] = useState("");
  const navigate = useNavigate();

  const createRoom = async () => {
    try {
      const res = await axios.post("http://localhost:8000/rooms/create");
      navigate(`/room/${res.data.roomId}`);
      toast.success("Room created!");
    } catch (error) {
      toast.error("Failed to create room");
    }
  };

  const joinRoom = (e) => {
    e.preventDefault();
    if (!roomId) return;
    navigate(`/room/${roomId}`);
  };

  return (
    <div className="landing-container">
      <div className="landing-content">
        <h1>Code & Sync</h1>
        <p>Real-time collaboration for developers.</p>
        <div className="actions">
          <button onClick={createRoom} className="btn-primary">
            Create New Room
          </button>
          <div className="divider">OR</div>
          <form onSubmit={joinRoom} className="join-form">
            <input
              type="text"
              placeholder="Enter Room ID"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
            />
            <button type="submit" className="btn-secondary">
              Join Room
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;
