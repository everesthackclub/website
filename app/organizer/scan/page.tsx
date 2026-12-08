"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrowserQRCodeReader } from "@zxing/browser";

interface Event {
  id: string;
  name: string;
  date: string;
  isActive: boolean;
}

interface ScanResult {
  success: boolean;
  attendee?: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    class: string;
    section: string;
  };
  message?: string;
  error?: string;
}

export default function ScannerPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string>("");
  const [isMobile, setIsMobile] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recent, setRecent] = useState<{ at: number; ok: boolean; name: string; note: string }[]>([]);

  useEffect(() => {
    if (!scanResult) return;
    const name = scanResult.attendee ? `${scanResult.attendee.firstName} ${scanResult.attendee.lastName}` : "Unknown ticket";
    setRecent((r) => [{ at: Date.now(), ok: scanResult.success, name, note: scanResult.success ? "Checked in" : scanResult.error || "Failed" }, ...r].slice(0, 30));
  }, [scanResult]);
  const codeReaderRef = useRef<BrowserQRCodeReader | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastScanRef = useRef<string>("");
  const processingRef = useRef<boolean>(false);

  // Sound effects
  const playSound = (type: 'success' | 'error' | 'warning') => {
    const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'success') {
      // Pleasant ascending tone for success
      oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
      oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
      oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.4);
    } else if (type === 'error') {
      // Lower buzz for error
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.15);
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } else if (type === 'warning') {
      // Double beep for already checked in
      oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // A4
      oscillator.frequency.setValueAtTime(440, audioContext.currentTime + 0.15);
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0, audioContext.currentTime + 0.1);
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime + 0.15);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.35);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.35);
    }
  };

  // Detect mobile
  useEffect(() => {
    setIsMobile(window.innerWidth < 1024);
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Check auth and load events
  useEffect(() => {
    const init = async () => {
      try {
        const authRes = await fetch("/api/organizer/me");
        if (!authRes.ok) {
          router.push("/organizer/login");
          return;
        }

        const eventsRes = await fetch("/api/events");
        const eventsData = await eventsRes.json();
        // completed events can't be scanned into; live one goes first
        const open: Event[] = (eventsData.events || [])
          .filter((e: Event & { isCompleted?: boolean }) => !e.isCompleted)
          .sort((a: Event, b: Event) => Number(b.isActive) - Number(a.isActive));
        setEvents(open);

        const activeEvent = open.find((e) => e.isActive);
        if (activeEvent) {
          setSelectedEventId(activeEvent.id);
        } else if (open.length > 0) {
          setSelectedEventId(open[0].id);
        }

        setIsAuthenticated(true);
        setIsLoading(false);
      } catch (error) {
        console.error("Init failed:", error);
        router.push("/organizer/login");
      }
    };

    init();
  }, [router]);

  // Initialize scanner
  useEffect(() => {
    // don't retry after a camera error — otherwise this loops forever when permission is denied
    if (!isAuthenticated || !selectedEventId || !videoRef.current || isScanning || cameraError) return;

    const startScanning = async () => {
      try {
        setCameraError("");
        const codeReader = new BrowserQRCodeReader();
        codeReaderRef.current = codeReader;

        // Get available devices
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        
        if (videoDevices.length === 0) {
          setCameraError("No camera found on this device");
          return;
        }

        // Use back camera on mobile if available
        const selectedDevice = videoDevices.find(device => 
          device.label.toLowerCase().includes('back')
        ) || videoDevices[0];

        setIsScanning(true);

        // Store the stream for cleanup
        const videoElement = videoRef.current;
        if (!videoElement) return;

        await codeReader.decodeFromVideoDevice(
          selectedDevice.deviceId,
          videoElement,
          async (result, error) => {
            if (result) {
              const ticketToken = result.getText();
              
              // Prevent duplicate scans - ignore if we're already processing or if it's the same code
              if (processingRef.current || lastScanRef.current === ticketToken) {
                return;
              }

              // Mark as processing
              processingRef.current = true;
              lastScanRef.current = ticketToken;
              setIsProcessing(true);

              try {
                const response = await fetch("/api/check-in", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ 
                    ticketToken,
                    eventId: selectedEventId 
                  }),
                });

                const data = await response.json();

                if (response.ok) {
                  playSound('success');
                  setScanResult({
                    success: true,
                    attendee: data.attendee,
                    message: data.message,
                  });
                } else {
                  // Check if already checked in
                  if (response.status === 409) {
                    playSound('warning');
                  } else {
                    playSound('error');
                  }
                  setScanResult({
                    success: false,
                    error: data.error || "Check-in failed",
                    message: data.message,
                    attendee: data.attendee,
                  });
                }

                // Resume scanning after 3 seconds
                setTimeout(() => {
                  setScanResult(null);
                  setIsProcessing(false);
                  processingRef.current = false;
                  // Clear last scan after cooldown so same QR can be scanned again
                  setTimeout(() => {
                    lastScanRef.current = "";
                  }, 2000);
                }, 3000);
              } catch (error) {
                console.error("Check-in error:", error);
                playSound('error');
                setScanResult({
                  success: false,
                  error: "Network error. Please try again.",
                });

                setTimeout(() => {
                  setScanResult(null);
                  setIsProcessing(false);
                  processingRef.current = false;
                  setTimeout(() => {
                    lastScanRef.current = "";
                  }, 2000);
                }, 3000);
              }
            }
          }
        );
      } catch (err) {
        const error = err as { name?: string; message?: string };
        console.error("Scanner error:", error);
        setCameraError(
          error?.name === "NotAllowedError"
            ? "Camera access was blocked. Allow camera in your browser settings, then reload."
            : error?.message || "Failed to start camera. Please check permissions."
        );
        setIsScanning(false);
      }
    };

    startScanning();

    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isAuthenticated, selectedEventId, isScanning, cameraError]);

  const handleLogout = async () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    try {
      await fetch("/api/organizer/logout", { method: "POST" });
      router.push("/organizer/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Mobile-only view
  if (isMobile) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b border-[#e7e5e4] p-3">
          <select
            value={selectedEventId}
            onChange={(e) => {
              if (videoRef.current?.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
              }
              setCameraError("");
              setSelectedEventId(e.target.value);
              setIsScanning(false);
            }}
            className="w-full px-4 py-3 border border-[#e7e5e4] rounded-lg text-[#1c1917] font-bold focus:outline-none focus:ring-2 focus:ring-[#ec3750]"
          >
            <option value="">Select Event</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name} {event.isActive && "(Active)"}
              </option>
            ))}
          </select>
        </div>

        {selectedEventId && (
          <div className="flex-1 flex flex-col">
            {cameraError && (
              <div className="p-4 bg-red-50 border-b border-red-200">
                <p className="text-red-700 font-bold text-center">{cameraError}</p>
                <button 
                  onClick={() => window.location.reload()} 
                  className="mt-2 w-full px-4 py-2 bg-red-600 text-white rounded-lg font-bold"
                >
                  Reload Page
                </button>
              </div>
            )}
            
            {/* Camera Feed with Scanner Frame */}
            <div className="relative bg-black flex items-center justify-center flex-1 overflow-hidden" style={{ minHeight: '60vh' }}>
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover"
                playsInline
                muted
              />
              
              {/* Scanner Overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {/* Dark overlay with cutout effect */}
                <div className="absolute inset-0" style={{
                  background: 'radial-gradient(circle at center, transparent 0%, transparent 140px, rgba(0,0,0,0.7) 180px)'
                }}></div>
                
                {/* Scanning frame */}
                <div className="relative z-10" style={{ width: '280px', height: '280px' }}>
                  {/* Corner borders */}
                  <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-[#5e6fe5]"></div>
                  <div className="absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 border-[#5e6fe5]"></div>
                  <div className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-[#5e6fe5]"></div>
                  <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-[#5e6fe5]"></div>
                  
                  {/* Center dot for aim */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-3 h-3 bg-[#5e6fe5] rounded-full opacity-50"></div>
                  </div>
                  
                  {/* Scanning line animation */}
                  {isScanning && !isProcessing && (
                    <div className="absolute inset-0 overflow-hidden">
                      <div 
                        className="w-full h-1 bg-gradient-to-r from-transparent via-[#5e6fe5] to-transparent"
                        style={{
                          animation: 'scan 2s ease-in-out infinite',
                        }}
                      ></div>
                    </div>
                  )}
                  
                  {/* Processing indicator */}
                  {isProcessing && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#5e6fe5]/20 backdrop-blur-sm rounded-lg">
                      <div className="text-center">
                        <div className="inline-block w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mb-2"></div>
                        <p className="text-white font-bold text-sm">Processing...</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {!isScanning && !cameraError && (
                <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/70">
                  <div className="text-white text-center px-6 py-4 rounded-2xl">
                    <div className="inline-block w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin mb-2"></div>
                    <p className="font-bold">Starting camera...</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Instructions */}
            {!scanResult && isScanning && !isProcessing && (
              <div className="bg-white p-4 border-t border-[#e7e5e4] flex items-center justify-between">
                <p className="text-[#57534e] text-sm font-medium">Align the QR code in the frame</p>
                <p className="text-sm text-[#1c1917] font-semibold tabular-nums">{recent.filter((r) => r.ok).length} checked in</p>
              </div>
            )}
            
            {isProcessing && !scanResult && (
              <div className="bg-[#5e6fe5] p-4 border-t border-[#4c5bc5]">
                <p className="text-center text-white font-bold">
                  Checking in...
                </p>
              </div>
            )}

            {scanResult && (
              <div className={`fixed inset-x-0 top-0 z-50 mx-4 mt-4 animate-slide-down`}>
                <div className={`rounded-2xl border-2 p-4 backdrop-blur-xl shadow-2xl ${
                  scanResult.success 
                    ? "bg-green-500/95 border-green-400" 
                    : "bg-red-500/95 border-red-400"
                }`}>
                  <div className="flex items-center gap-3">
                    <div className={`text-3xl ${scanResult.success ? "animate-bounce" : "animate-pulse"}`}>
                      {scanResult.success ? "✓" : "✗"}
                    </div>
                    <div className="flex-1 text-white">
                      <h3 className="text-lg font-black">
                        {scanResult.success ? "Checked In!" : scanResult.error}
                      </h3>
                      {scanResult.attendee && (
                        <p className="text-sm opacity-90 mt-1">
                          {scanResult.attendee.firstName} {scanResult.attendee.lastName}
                        </p>
                      )}
                      {!scanResult.success && scanResult.message && (
                        <p className="text-xs opacity-80 mt-1">{scanResult.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Desktop view with sidebar
  return (
    <main className="flex-1 min-w-0 overflow-auto">
      <div className="max-w-6xl mx-auto px-8 py-8">
        <div className="mb-6 flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#1c1917]">Scanner</h1>
            <p className="text-sm text-[#78716c] mt-1">Point a ticket QR code at your webcam. On a phone, open this page to scan.</p>
          </div>
          <select
            value={selectedEventId}
            onChange={(e) => {
              if (videoRef.current?.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
              }
              setCameraError("");
              setSelectedEventId(e.target.value);
              setIsScanning(false);
            }}
            className="h-10 min-w-[260px] px-3 border border-[#e7e5e4] rounded-lg bg-white text-sm font-semibold text-[#1c1917] focus:outline-none focus:ring-2 focus:ring-[#1c1917]/10"
          >
            <option value="">Select event</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name} {event.isActive && "(Active)"}
              </option>
            ))}
          </select>
        </div>

        {events.length === 0 && (
          <div className="bg-white rounded-xl border border-[#e7e5e4] py-14 text-center">
            <p className="text-sm font-semibold text-[#1c1917]">No open events</p>
            <p className="text-sm text-[#78716c] mt-1">Create an event or reopen one to start checking people in.</p>
          </div>
        )}

        {selectedEventId && (
          <div className="grid xl:grid-cols-[1fr_300px] gap-6">
          <div>
            {cameraError && (
              <div className="p-6 bg-red-50 border border-red-200 rounded-2xl mb-6">
                <p className="text-red-700 font-bold text-center mb-3">{cameraError}</p>
                <button 
                  onClick={() => window.location.reload()} 
                  className="w-full px-4 py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700"
                >
                  Reload Page
                </button>
              </div>
            )}
            <div className="bg-black rounded-xl overflow-hidden relative flex items-center justify-center" style={{ minHeight: '480px', maxHeight: '70vh' }}>
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover"
                playsInline
                muted
              />
              
              {/* Scanner Overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                {/* Dark overlay with radial cutout */}
                <div className="absolute inset-0" style={{
                  background: 'radial-gradient(circle at center, transparent 0%, transparent 200px, rgba(0,0,0,0.7) 260px)'
                }}></div>
                
                {/* Scanning frame */}
                <div className="relative z-10" style={{ width: '320px', height: '320px' }}>
                  {/* Corner borders */}
                  <div className="absolute top-0 left-0 w-20 h-20 border-t-4 border-l-4 border-[#5e6fe5]"></div>
                  <div className="absolute top-0 right-0 w-20 h-20 border-t-4 border-r-4 border-[#5e6fe5]"></div>
                  <div className="absolute bottom-0 left-0 w-20 h-20 border-b-4 border-l-4 border-[#5e6fe5]"></div>
                  <div className="absolute bottom-0 right-0 w-20 h-20 border-b-4 border-r-4 border-[#5e6fe5]"></div>
                  
                  {/* Center dot */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-4 h-4 bg-[#5e6fe5] rounded-full opacity-50"></div>
                  </div>
                  
                  {/* Scanning line animation */}
                  {isScanning && !isProcessing && (
                    <div className="absolute inset-0 overflow-hidden">
                      <div 
                        className="w-full h-1 bg-gradient-to-r from-transparent via-[#5e6fe5] to-transparent"
                        style={{
                          animation: 'scan 2s ease-in-out infinite',
                        }}
                      ></div>
                    </div>
                  )}
                  
                  {/* Processing indicator */}
                  {isProcessing && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#5e6fe5]/20 backdrop-blur-sm rounded-lg">
                      <div className="text-center">
                        <div className="inline-block w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mb-3"></div>
                        <p className="text-white font-bold text-lg">Processing...</p>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Instructions overlay */}
                {isScanning && !isProcessing && !scanResult && (
                  <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-sm px-6 py-3 rounded-full">
                    <p className="text-white font-medium text-sm">Align QR code within the frame</p>
                  </div>
                )}
              </div>
              
              {!isScanning && !cameraError && (
                <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/70">
                  <div className="text-white text-center">
                    <div className="inline-block w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-lg font-bold">Starting camera...</p>
                  </div>
                </div>
              )}
            </div>

          </div>

          <aside className="bg-white rounded-xl border border-[#e7e5e4] overflow-hidden self-start">
            <div className="flex items-center justify-between px-4 h-12 border-b border-[#f0efed]">
              <p className="text-sm font-semibold text-[#1c1917]">This session</p>
              <p className="text-xs text-[#78716c] tabular-nums">{recent.filter((r) => r.ok).length} checked in</p>
            </div>
            {recent.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-[#a8a29e]">Scans will show up here</p>
            ) : (
              <ul className="max-h-[60vh] overflow-auto divide-y divide-[#f5f5f4]">
                {recent.map((r) => (
                  <li key={r.at} className="flex items-center gap-3 px-4 py-2.5">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${r.ok ? "bg-green-500" : "bg-red-500"}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#1c1917] truncate">{r.name}</p>
                      <p className={`text-xs ${r.ok ? "text-[#78716c]" : "text-red-600"}`}>{r.note}</p>
                    </div>
                    <span className="text-xs text-[#a8a29e] tabular-nums">{new Date(r.at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>
                  </li>
                ))}
              </ul>
            )}
          </aside>

            {scanResult && (
              <div className={`fixed top-8 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-md animate-slide-down`}>
                <div className={`rounded-2xl border-2 p-5 backdrop-blur-xl shadow-2xl ${
                  scanResult.success 
                    ? "bg-green-500/95 border-green-400" 
                    : "bg-red-500/95 border-red-400"
                }`}>
                  <div className="flex items-center gap-4">
                    <div className={`text-4xl ${scanResult.success ? "animate-bounce" : "animate-pulse"}`}>
                      {scanResult.success ? "✓" : "✗"}
                    </div>
                    <div className="flex-1 text-white">
                      <h3 className="text-2xl font-black">
                        {scanResult.success ? "Checked In!" : scanResult.error}
                      </h3>
                      {scanResult.attendee && (
                        <p className="text-base opacity-90 mt-1">
                          {scanResult.attendee.firstName} {scanResult.attendee.lastName}
                        </p>
                      )}
                      {!scanResult.success && scanResult.message && (
                        <p className="text-sm opacity-80 mt-1">{scanResult.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
