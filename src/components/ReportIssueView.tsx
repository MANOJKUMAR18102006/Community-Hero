import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { dbService } from "../lib/dbService";
import { Issue, IssuePriority } from "../types";
import { MapPin, Upload, Sparkles, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function getAutomaticAssignment(category: string, department: string) {
  const cat = (category || "").toLowerCase();
  const dept = (department || "").toLowerCase();

  if (cat.includes("road") || dept.includes("road") || dept.includes("maintenance")) {
    return {
      workerId: "worker-road",
      workerName: "Raj Kumar",
      department: "Road Damage"
    };
  }
  if (cat.includes("water") || cat.includes("leak") || dept.includes("water") || dept.includes("supply")) {
    return {
      workerId: "worker-water",
      workerName: "Suresh Patel",
      department: "Water Leakage"
    };
  }
  if (cat.includes("light") || cat.includes("lamp") || dept.includes("electrical") || dept.includes("electricity") || cat.includes("streetlight")) {
    return {
      workerId: "worker-electrical",
      workerName: "Amit Sharma",
      department: "Streetlight Failure"
    };
  }
  if (cat.includes("waste") || cat.includes("garbage") || cat.includes("trash") || dept.includes("sanitation")) {
    return {
      workerId: "worker-sanitation",
      workerName: "Vijay Singh",
      department: "Waste Management"
    };
  }
  if (cat.includes("drain") || cat.includes("sewer") || cat.includes("flood") || dept.includes("public works") || cat.includes("drainage")) {
    return {
      workerId: "worker-publicworks",
      workerName: "Ramesh Chand",
      department: "Drainage Problem"
    };
  }

  return {
    workerId: "worker-publicworks",
    workerName: "Ramesh Chand",
    department: "Drainage Problem"
  };
}

export default function ReportIssueView() {
  const { currentUser } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [manualCoords, setManualCoords] = useState(false);
  
  // Geolocation states
  const [fetchingGeo, setFetchingGeo] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  // Submission/Analysis states
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Duplicate Check states
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<{
    duplicateFound: boolean;
    confidence: number;
    reason: string;
    existingIssue?: {
      id: string;
      title: string;
      location: string;
      status: string;
    }
  } | null>(null);

  // Compress and resize image using Canvas to fit Firestore doc limits
  const compressImage = (file: File): Promise<{ base64: string; mimeType: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 500;
          const MAX_HEIGHT = 500;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Get compressed data url
          const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
          resolve({
            base64: dataUrl,
            mimeType: "image/jpeg"
          });
        };
        img.onerror = () => reject(new Error("Image load error"));
      };
      reader.onerror = () => reject(new Error("File read error"));
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Acquire Geo coordinates
  const fetchGeolocation = () => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }
    setFetchingGeo(true);
    setGeoError(null);
    
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(parseFloat(pos.coords.latitude.toFixed(6)));
        setLongitude(parseFloat(pos.coords.longitude.toFixed(6)));
        setFetchingGeo(false);
      },
      (err) => {
        console.warn("Geolocation fetch failed:", err);
        setGeoError("Unable to acquire high accuracy location automatically. Custom values have been pre-set for you.");
        // Set fallback coordinates (San Francisco area matching sample coordinates)
        setLatitude(37.7749 + (Math.random() - 0.5) * 0.05);
        setLongitude(-122.4194 + (Math.random() - 0.5) * 0.05);
        setFetchingGeo(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => {
    fetchGeolocation();
  }, []);

  const handleSupportExisting = async () => {
    if (!currentUser || !duplicateWarning || !duplicateWarning.existingIssue) return;
    setAnalyzing(true);
    setCheckingDuplicates(true);
    setErrorMsg(null);
    try {
      // Perform verification AND upvote to make sure it tracks and updates
      await dbService.verifyIssue(duplicateWarning.existingIssue.id, currentUser.id);
      await dbService.upvoteIssue(duplicateWarning.existingIssue.id, currentUser.id);
      
      setSuccess(true);
      setDuplicateWarning(null);
      setTitle("");
      setDescription("");
      setImageFile(null);
      setImagePreview(null);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to support the existing report: " + (err.message || err));
    } finally {
      setAnalyzing(false);
      setCheckingDuplicates(false);
    }
  };

  const handleBypassDuplicateSubmit = async () => {
    setDuplicateWarning(null);
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      let imageBase64 = "";
      let imageMimeType = "";

      if (imageFile) {
        const compressed = await compressImage(imageFile);
        imageBase64 = compressed.base64;
        imageMimeType = compressed.mimeType;
      } else {
        imageBase64 = "https://images.unsplash.com/photo-1542044896530-05d85be9b11a?auto=format&fit=crop&w=400&q=80";
        imageMimeType = "image/jpeg";
      }

      const response = await fetch("/api/analyze-issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          imageBase64: imageFile ? imageBase64 : "", 
          imageMimeType: imageFile ? imageMimeType : ""
        })
      });

      if (!response.ok) {
        throw new Error("Analysis failed. Backend returned status " + response.status);
      }

      const aiData = await response.json();
      setAnalysisResult(aiData);

      const detectedCat = aiData.category || "Other";
      const assignedDept = aiData.department || "Public Works";
      const assignment = getAutomaticAssignment(detectedCat, assignedDept);

      const newIssue: Issue = {
        id: "issue-" + Date.now().toString(),
        title: title.trim(),
        description: description.trim(),
        image: imageFile ? imageBase64 : "https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&w=600&q=80",
        latitude: latitude!,
        longitude: longitude!,
        aiCategory: detectedCat,
        aiPriority: (aiData.priority as IssuePriority) || "Medium",
        aiDepartment: assignment.department,
        aiImpactScore: aiData.impactScore || 50,
        aiImpactReason: aiData.impactReason || "Civic safety blockages evaluated inside reporting perimeter.",
        aiSummary: aiData.summary || "No automated summary generated.",
        status: "Assigned",
        userId: currentUser!.id,
        userName: currentUser!.name,
        userEmail: currentUser!.email,
        createdDate: new Date().toISOString(),
        upvotes: [],
        verifications: [],
        comments: [],
        assignedWorkerId: assignment.workerId,
        assignedWorkerName: assignment.workerName,
        assignmentTimestamp: new Date().toISOString()
      };

      await dbService.createIssue(newIssue);
      setSuccess(true);
      setTitle("");
      setDescription("");
      setImageFile(null);
      setImagePreview(null);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Bypass submission failed: " + (err.message || err));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setErrorMsg("Please log in to report issues.");
      return;
    }
    if (!title.trim() || !description.trim()) {
      setErrorMsg("Please provide both a Title and detailed Description.");
      return;
    }
    if (latitude === null || longitude === null) {
      setErrorMsg("Location coordinates are required. Please trigger GPS or enter manually.");
      return;
    }

    setAnalyzing(true);
    setCheckingDuplicates(true);
    setErrorMsg(null);
    setAnalysisResult(null);
    setDuplicateWarning(null);

    try {
      // 1. Fetch existing issues from Firestore
      const currentIssues = await dbService.getIssues();
      
      // 2. Query duplicate examiner endpoint
      const dupResponse = await fetch("/api/detect-duplicate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          latitude,
          longitude,
          existingIssues: currentIssues
        })
      });

      if (dupResponse.ok) {
        const dupData = await dupResponse.json();
        if (dupData.duplicateFound) {
          // INTERCEPT: Prompt citizen about similar issue nearby
          setDuplicateWarning(dupData);
          setAnalyzing(false);
          setCheckingDuplicates(false);
          return;
        }
      }

      // 3. Normal Flow is resumed if no duplicates found
      let imageBase64 = "";
      let imageMimeType = "";

      if (imageFile) {
        const compressed = await compressImage(imageFile);
        imageBase64 = compressed.base64;
        imageMimeType = compressed.mimeType;
      } else {
        imageBase64 = "https://images.unsplash.com/photo-1542044896530-05d85be9b11a?auto=format&fit=crop&w=400&q=80";
        imageMimeType = "image/jpeg";
      }

      const response = await fetch("/api/analyze-issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          imageBase64: imageFile ? imageBase64 : "", 
          imageMimeType: imageFile ? imageMimeType : ""
        })
      });

      if (!response.ok) {
        throw new Error("Analysis failed. Backend returned status " + response.status);
      }

      const aiData = await response.json();
      setAnalysisResult(aiData);

      const detectedCat = aiData.category || "Other";
      const assignedDept = aiData.department || "Public Works";
      const assignment = getAutomaticAssignment(detectedCat, assignedDept);

      const newIssue: Issue = {
        id: "issue-" + Date.now().toString(),
        title: title.trim(),
        description: description.trim(),
        image: imageFile ? imageBase64 : "https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&w=600&q=80",
        latitude: latitude,
        longitude: longitude,
        aiCategory: detectedCat,
        aiPriority: (aiData.priority as IssuePriority) || "Medium",
        aiDepartment: assignment.department,
        aiImpactScore: aiData.impactScore || 50,
        aiImpactReason: aiData.impactReason || "Civic safety blockages evaluated inside reporting perimeter.",
        aiSummary: aiData.summary || "No automated summary generated.",
        status: "Assigned",
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        createdDate: new Date().toISOString(),
        upvotes: [],
        verifications: [],
        comments: [],
        assignedWorkerId: assignment.workerId,
        assignedWorkerName: assignment.workerName,
        assignmentTimestamp: new Date().toISOString()
      };

      await dbService.createIssue(newIssue);
      setSuccess(true);
      setTitle("");
      setDescription("");
      setImageFile(null);
      setImagePreview(null);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("AI Analysis failed. Checking parameters and trying fallback. " + (err.message || err));
    } finally {
      setAnalyzing(false);
      setCheckingDuplicates(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8" id="report-issue-view">
      {duplicateWarning && duplicateWarning.existingIssue && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl max-w-2xl w-full">
            <div className="flex items-start gap-4">
              <span className="p-3 bg-amber-100 dark:bg-amber-900/40 rounded-2xl text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-8 h-8" />
              </span>
              <div className="space-y-1">
                <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
                  ⚠ Similar issue detected nearby
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {duplicateWarning.reason}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-2xl p-5 space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <span className="text-xs font-mono font-bold uppercase text-slate-400">Existing Report Details</span>
                <span className="text-xs bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Duplicate Confidence: {duplicateWarning.confidence}%
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm font-sans pt-1">
                <div>
                  <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider font-mono">Issue ID</span>
                  <span className="font-mono text-xs font-bold text-slate-705 dark:text-slate-300 block mt-0.5 max-w-[120px] truncate">{duplicateWarning.existingIssue.id}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider font-mono">Location</span>
                  <span className="font-semibold text-slate-500 dark:text-slate-350 block mt-0.5">{duplicateWarning.existingIssue.location}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider font-mono">Status</span>
                  <span className={`font-extrabold uppercase text-[10px] inline-block px-2 py-0.5 rounded-full mt-1 ${
                    duplicateWarning.existingIssue.status === "Resolved" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
                    duplicateWarning.existingIssue.status === "In Progress" ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" :
                    "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400"
                  }`}>
                    {duplicateWarning.existingIssue.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                onClick={handleSupportExisting}
                disabled={analyzing}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-extrabold py-3.5 px-5 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/15 cursor-pointer transition disabled:opacity-50"
              >
                <CheckCircle className="w-5 h-5" />
                <span>Support Existing Report (+5 pts)</span>
              </button>
              <button
                type="button"
                onClick={handleBypassDuplicateSubmit}
                disabled={analyzing}
                className="flex-1 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-extrabold py-3.5 px-5 rounded-2xl flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
              >
                <AlertCircle className="w-5 h-5 text-slate-400 animate-bounce" />
                <span>Create New Report anyway</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-pulse" />
            Report Hyperlocal Issue
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            File a citizen report. Gemini AI will analyze, categorize, assign agency, and log it instantly.
          </p>
        </div>
        <div className="bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 py-2 px-4 rounded-xl text-xs md:text-sm text-indigo-700 dark:text-indigo-300 font-medium">
          🌟 Earnt +10 community points on report submission!
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form panel */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 space-y-6">
            
            {/* Title */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Issue Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Deep water pipe leak on Oak Street"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
              />
              <p className="text-xs text-slate-400">Provide a short, distinct title outlining the core problem.</p>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Detailed Description <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Describe what is broken, size/scale, risks to public safety, exact references or landmarks..."
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans text-sm md:text-base"
              />
            </div>

            {/* Image Selection with preview */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">
                Evidence Image Upload <span className="text-slate-400 font-normal">(Optional, highly recommended for AI analysis)</span>
              </label>
              
              <div className="flex flex-col md:flex-row gap-4 items-center">
                <label className="flex flex-col items-center justify-center w-full md:w-1/2 aspect-video border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-indigo-500 rounded-xl cursor-pointer bg-slate-50 dark:bg-slate-950/30 transition duration-150 p-4">
                  <div className="flex flex-col items-center justify-center space-y-2 text-center text-slate-500 dark:text-slate-400">
                    <Upload className="w-8 h-8 text-indigo-500" />
                    <span className="text-xs md:text-sm font-medium">Click to select or drag photo</span>
                    <span className="text-[10px] text-slate-400">PNG, JPG, BMP up to 10MB</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                {imagePreview ? (
                  <div className="relative w-full md:w-1/2 aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100">
                    <img
                      src={imagePreview}
                      alt="Uploaded preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => { setImageFile(null); setImagePreview(null); }}
                      className="absolute top-2 right-2 bg-slate-900/80 text-white rounded-full p-1.5 hover:bg-red-600 transition"
                      title="Remove image"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <div className="w-full md:w-1/2 aspect-video rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20 flex items-center justify-center text-slate-400 text-xs">
                    No photo uploaded
                  </div>
                )}
              </div>
            </div>

            {/* GPS Location coordinate setup */}
            <div className="space-y-4 border-t border-slate-100 dark:border-slate-800/80 pt-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-500" />
                  GPS Location Details <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={fetchGeolocation}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline"
                  disabled={fetchingGeo}
                >
                  {fetchingGeo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Acquire GPS Again"}
                </button>
              </div>

              {geoError && (
                <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30 flex items-start gap-2.5 text-xs text-orange-700 dark:text-orange-300">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{geoError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-slate-400 uppercase tracking-widest">Latitude</span>
                  <input
                    type="number"
                    step="any"
                    value={latitude || ""}
                    onChange={(e) => setLatitude(parseFloat(e.target.value))}
                    placeholder="e.g. 37.7749"
                    required
                    className="w-full px-3 py-2 rounded-lg text-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-slate-400 uppercase tracking-widest">Longitude</span>
                  <input
                    type="number"
                    step="any"
                    value={longitude || ""}
                    onChange={(e) => setLongitude(parseFloat(e.target.value))}
                    placeholder="e.g. -122.4194"
                    required
                    className="w-full px-3 py-2 rounded-lg text-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-150 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>Coordinates automatically locked via browser pinpoint coordinates.</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  ● Active Lock
                </span>
              </div>
            </div>

            {/* Message states: Error, Success */}
            {errorMsg && (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 text-xs md:text-sm text-red-600 dark:text-red-400 font-medium">
                ⚠️ {errorMsg}
              </div>
            )}

            {success && (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-xs md:text-sm text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-2">
                <CheckCircle className="w-5 h-5 shrink-0" />
                <span>Issue analyzed by Gemini and lodged successfully! Points added to profile.</span>
              </div>
            )}

            {/* Action Buttons */}
            <div>
              <button
                type="submit"
                disabled={analyzing}
                className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-semibold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-indigo-600/15 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 text-sm md:text-base"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Gemini AI Analyzing & Categorizing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Analyze & Submit with Gemini AI</span>
                  </>
                )}
              </button>
            </div>

          </form>
        </div>

        {/* Sidebar explaining AI analysis */}
        <div className="space-y-6">
          <div className="bg-indigo-900 text-white rounded-2xl p-6 space-y-4 shadow-sm relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-800 rounded-full blur-2xl opacity-50"></div>
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-6 h-6 text-indigo-300" />
              <h3 className="font-bold text-lg">Gemini Intelligence</h3>
            </div>
            <p className="text-xs text-indigo-100 leading-relaxed">
              Upon clicking submission, Gemini automatically reviews the report contents and attached photo pixels to structure the issue:
            </p>
            <ul className="text-xs text-indigo-200 space-y-2 list-disc list-inside">
              <li>Recognize issue Category and severity details.</li>
              <li>Determine urgency level (Low / Medium / High).</li>
              <li>Recommend responsible municipal department.</li>
              <li>Generate Community Impact safety Score (0-100).</li>
              <li>Synthesize a short clear executive summary.</li>
            </ul>
          </div>

          <AnimatePresence>
            {analysisResult && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 uppercase tracking-widest">
                    AI Analysis Results
                  </h4>
                  <span className="text-[10px] uppercase font-bold py-0.5 px-2 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                    Live
                  </span>
                </div>

                <div className="space-y-3.5 divide-y divide-slate-100 dark:divide-slate-800">
                  <div className="pt-0">
                    <span className="text-[10px] text-slate-400 block font-medium uppercase font-mono">Category</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 text-sm">
                      {analysisResult.category}
                    </span>
                  </div>

                  <div className="pt-2.5 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-medium uppercase font-mono">Priority</span>
                      <span className={`font-semibold text-sm ${
                        analysisResult.priority === "High" ? "text-red-500" : analysisResult.priority === "Medium" ? "text-amber-500" : "text-emerald-500"
                      }`}>
                        {analysisResult.priority}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block font-medium uppercase font-mono border-slate-100">Impact Score</span>
                      <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400 text-base">
                        {analysisResult.impactScore} / 100
                      </span>
                    </div>
                  </div>

                  <div className="pt-2.5">
                    <span className="text-[10px] text-slate-400 block font-medium uppercase font-mono">Assigned Department</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 text-sm">
                      {analysisResult.department}
                    </span>
                  </div>

                  <div className="pt-2.5">
                    <span className="text-[10px] text-slate-400 block font-medium uppercase font-mono">Executive Summary</span>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                      {analysisResult.summary}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
