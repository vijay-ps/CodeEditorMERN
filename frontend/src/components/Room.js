import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Controlled as CodeMirror } from "react-codemirror2";
import io from "socket.io-client";
import axios from "axios";
import { toast } from "react-toastify";
import "codemirror/lib/codemirror.css";
import "codemirror/theme/dracula.css";
import "codemirror/mode/javascript/javascript";
import "codemirror/mode/python/python";

const socket = io.connect("http://localhost:8000");

function Room() {
  const { roomId } = useParams();
  const [code, setCode] = useState("// Start coding...");
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!roomId) {
      navigate("/");
      return;
    }

    socket.emit("join_room", { roomId });
    toast.info(`Joined Room: ${roomId}`);

    const handleReceiveCode = (newCode) => {
      setCode((prevCode) => {
        if (newCode !== prevCode) {
          return newCode;
        }
        return prevCode;
      });
    };

    const handleReceiveLanguage = (newLang) => {
      setLanguage(newLang);
    };

    const handleReceiveOutput = ({ output, isError }) => {
      setOutput(output);
      setIsError(isError);
    };

    socket.on("receive_code", handleReceiveCode);
    socket.on("receive_language", handleReceiveLanguage);
    socket.on("receive_output", handleReceiveOutput);

    return () => {
      socket.off("receive_code", handleReceiveCode);
      socket.off("receive_language", handleReceiveLanguage);
      socket.off("receive_output", handleReceiveOutput);
    };
  }, [roomId, navigate]);

  const handleCodeChange = (editor, data, value) => {
    setCode(value);
    socket.emit("code_update", { roomId, code: value });
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    socket.emit("language_change", { roomId, language: newLang });
  };

  const runCode = async () => {
    setIsRunning(true);
    setIsError(false);
    try {
      const res = await axios.post("http://localhost:8000/execute", {
        language: language,
        version: language === "javascript" ? "18.15.0" : "3.10.0", // Piston versions
        code: code,
      });
      const { run } = res.data;
      const result = run.output;
      const errorOccurred = run.code !== 0;

      setOutput(result);
      setIsError(errorOccurred);
      socket.emit("output_update", {
        roomId,
        output: result,
        isError: errorOccurred,
      });
    } catch (error) {
      toast.error("Execution failed");
      setOutput("Error executing code");
      setIsError(true);
    } finally {
      setIsRunning(false);
    }
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    toast.success("Room ID copied to clipboard");
  };

  const editorOptions = useMemo(
    () => ({
      mode: language,
      theme: "dracula",
      lineNumbers: true,
      autoCloseBrackets: true,
      matchBrackets: true,
    }),
    [language]
  );

  return (
    <div className="room-container">
      <div className="sidebar">
        <h3>CodeRoom</h3>
        <div className="room-info">
          <p>Room ID:</p>
          <div className="id-box" onClick={copyRoomId} title="Click to Copy">
            {roomId}
          </div>
        </div>

        <div className="control-group">
          <label>Language:</label>
          <select
            value={language}
            onChange={handleLanguageChange}
            className="lang-select"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
          </select>
        </div>

        <button onClick={runCode} className="btn-primary" disabled={isRunning}>
          {isRunning ? "Running..." : "Run Code"}
        </button>

        <button onClick={() => navigate("/")} className="btn-secondary">
          Leave Room
        </button>
      </div>
      <div className="editor-area">
        <div className="editor-wrapper">
          <CodeMirror
            value={code}
            options={editorOptions}
            onBeforeChange={handleCodeChange}
            editorDidMount={(editor) => {
              setTimeout(() => {
                editor.refresh();
              }, 100);
            }}
          />
        </div>
        <div className={`output-panel ${isError ? "error-output" : ""}`}>
          <h4>Output:</h4>
          <pre>{output}</pre>
        </div>
      </div>
    </div>
  );
}

export default Room;
