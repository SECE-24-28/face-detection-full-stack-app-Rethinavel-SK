"use client";
import { useEffect, useRef, useState } from "react";
import Camera from "./components/Camera";
import FaceResult from "./components/FaceResult";
import { loadModels, faceapi } from "./lib/faceapi";

interface Person {
  id: number;
  name: string;
}

export default function Home() {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [match, setMatch] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [persons, setPersons] = useState<Person[]>([]);
  const [registerName, setRegisterName] = useState("");
  const [lastDescriptor, setLastDescriptor] = useState<number[] | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    loadModels().then(() => setModelsLoaded(true));
    fetchPersons();
  }, []);

  async function fetchPersons() {
    const res = await fetch("/api/persons");
    const data = await res.json();
    setPersons(data);
  }

  async function handleCapture(imageSrc: string) {
    if (!modelsLoaded) return;
    setDetecting(true);

    const img = new Image();
    img.src = imageSrc;
    await new Promise((r) => (img.onload = r));

    const detection = await faceapi
      .detectSingleFace(img)
      .withFaceLandmarks()
      .withFaceDescriptor();

    setDetecting(false);
    if (!detection) {
      setMatch(null);
      setLastDescriptor(null);
      return;
    }

    const descriptor = Array.from(detection.descriptor);
    setLastDescriptor(descriptor);

    const res = await fetch("/api/detect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ descriptor }),
    });
    const data = await res.json();
    setMatch(data.match);
    setConfidence(data.confidence);
  }

  async function handleRegister() {
    if (!registerName || !lastDescriptor) return setStatus("Capture a face first.");
    const res = await fetch("/api/persons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: registerName, descriptor: lastDescriptor }),
    });
    if (res.ok) {
      setStatus(`✅ Registered "${registerName}"`);
      setRegisterName("");
      fetchPersons();
    }
  }

  async function handleDelete(id: number) {
    await fetch("/api/persons", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    fetchPersons();
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center py-10 gap-6 px-4">
      <h1 className="text-3xl font-bold tracking-tight">🎭 Face Recognition</h1>

      {!modelsLoaded ? (
        <p className="text-yellow-400 animate-pulse">Loading face detection models...</p>
      ) : (
        <Camera onCapture={handleCapture} />
      )}

      <FaceResult match={match} confidence={confidence} detecting={detecting} />

      <div className="flex gap-2 w-full max-w-lg">
        <input
          className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
          placeholder="Enter name to register face..."
          value={registerName}
          onChange={(e) => setRegisterName(e.target.value)}
        />
        <button
          onClick={handleRegister}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-semibold"
        >
          Register
        </button>
      </div>

      {status && <p className="text-green-400 text-sm">{status}</p>}

      {persons.length > 0 && (
        <div className="w-full max-w-lg">
          <h2 className="text-lg font-semibold mb-2">Registered Persons</h2>
          <ul className="space-y-2">
            {persons.map((p) => (
              <li key={p.id} className="flex justify-between items-center bg-gray-800 px-4 py-2 rounded-lg text-sm">
                <span>{p.name}</span>
                <button onClick={() => handleDelete(p.id)} className="text-red-400 hover:text-red-300">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
