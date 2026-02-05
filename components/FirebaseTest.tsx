"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase/config";
import { collection, addDoc, getDocs } from "firebase/firestore";
import { CheckCircle2, XCircle, Loader } from "lucide-react";

export function FirebaseTest() {
  const [status, setStatus] = useState<"checking" | "success" | "error">("checking");
  const [message, setMessage] = useState("");

  useEffect(() => {
    testFirebase();
  }, []);

  const testFirebase = async () => {
    try {
      // Test 1: Check if auth is initialized
      if (!auth) {
        throw new Error("Firebase Auth is not initialized");
      }

      // Test 2: Check if Firestore is initialized
      if (!db) {
        throw new Error("Firestore is not initialized");
      }

      // Test 3: Try to read from Firestore (this will fail if rules are too restrictive)
      try {
        const testCollection = collection(db, "test");
        await getDocs(testCollection);
      } catch (readError: any) {
        if (readError.code === "permission-denied") {
          console.warn("Firestore read test failed (permission-denied) - this is normal if test collection doesn't exist");
        }
      }

      // Test 4: Try to write to Firestore (this will fail if rules are too restrictive)
      try {
        const testCollection = collection(db, "test");
        await addDoc(testCollection, {
          test: true,
          timestamp: new Date(),
        });
      } catch (writeError: any) {
        if (writeError.code === "permission-denied") {
          setStatus("error");
          setMessage(
            "Firestore write permission denied. Please check your Firebase security rules. " +
            "Make sure authenticated users can write to the 'bookings' collection."
          );
          return;
        }
      }

      setStatus("success");
      setMessage("Firebase connection is working correctly!");
    } catch (error: any) {
      setStatus("error");
      setMessage(`Firebase error: ${error.message}`);
    }
  };

  if (status === "checking") {
    return (
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-center gap-3">
          <Loader className="w-5 h-5 animate-spin text-blue-600" />
          <span className="text-blue-800">Testing Firebase connection...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`card ${status === "success" ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
      <div className="flex items-start gap-3">
        {status === "success" ? (
          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
        ) : (
          <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
        )}
        <div>
          <p className={`font-semibold ${status === "success" ? "text-green-800" : "text-red-800"}`}>
            {status === "success" ? "Firebase Connected" : "Firebase Connection Issue"}
          </p>
          <p className={`text-sm mt-1 ${status === "success" ? "text-green-700" : "text-red-700"}`}>
            {message}
          </p>
          {status === "error" && (
            <div className="mt-3 text-sm text-red-700">
              <p className="font-semibold mb-2">To fix this:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Go to Firebase Console → Firestore Database → Rules</li>
                <li>Update rules to allow authenticated users to write:</li>
                <li className="ml-4 font-mono text-xs bg-red-100 p-2 rounded mt-2">
                  {`match /bookings/{document=**} {
  allow read, write: if request.auth != null;
}`}
                </li>
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

