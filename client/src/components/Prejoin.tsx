import { useRef, useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

export default function PreJoin() {
  const { meetingId = '' } = useParams()
  const navigate = useNavigate()
  const [micOn, setMicOn] = useState(false)
  const [videoOn, setVideoOn] = useState(false)
  const [mediaError, setMediaError] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);

useEffect(() => {


  return () => {
    cameraStreamRef.current?.getTracks().forEach(track => track.stop())
    micStreamRef.current?.getTracks().forEach(track => track.stop())
  }
}, [])


  async function toggleVideo() {
    setMediaError('');

    if(videoOn) {
        cameraStreamRef.current?.getTracks().forEach(track => track.stop());
        cameraStreamRef.current = null;

        if(videoRef.current) {
            videoRef.current.srcObject = null;
        }

        setVideoOn(false);
        return;
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
        });

        cameraStreamRef.current = stream;
        if(videoRef.current) {
            videoRef.current.srcObject = stream;
        }

        setVideoOn(true);
    } catch (error) {
        setMediaError('camera access was denied or unablable');
    }
  }

  async function toggleMic() {

    if(micOn) {
        micStreamRef.current?.getTracks().forEach(track => track.stop());
        micStreamRef.current = null;
        setMicOn(false);
        return;
    }
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: false,
            audio: true
        });

        micStreamRef.current = stream;
        setMicOn(true);
    } catch (error) {
        setMediaError('Failed to get audio');
    }
  }




  function joinMeeting() {
    // Remember that this visit to /call/:meetingId came from this page.
    sessionStorage.setItem(`joining:${meetingId}`, 'true');
    sessionStorage.setItem('videoIsOn', JSON.stringify(videoOn));
    sessionStorage.setItem('audioIsOn', JSON.stringify(micOn));
    navigate(`/call/${meetingId}`)
  }

  return (
    <main className="prejoin-page">
      <section className="prejoin-popup">
        <h1>Ready to join?</h1>

        <div className="prejoin-preview">
            {mediaError && <p role="alert">{mediaError}</p>}
          <video autoPlay playsInline muted ref={videoRef} />
          {!videoOn && <div className="prejoin-camera-off">Camera off</div>}
          <div className="prejoin-media-controls">
            <button
              type="button"
              className={!micOn ? 'is-off' : ''}
              aria-label={micOn ? 'Mute microphone' : 'Unmute microphone'}
              aria-pressed={micOn}
              onClick={toggleMic}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {micOn ? <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8" /></> : <><path d="M9 9v3a3 3 0 0 0 5.1 2.1M15 9V6a3 3 0 0 0-5.9-.7M5 11a7 7 0 0 0 12 5M19 11a7 7 0 0 1-.7 3M12 18v3m-4 0h8M3 3l18 18" /></>}
              </svg>
            </button>

            <button
              type="button"
              className={!videoOn ? 'is-off' : ''}
              aria-label={videoOn ? 'Turn camera off' : 'Turn camera on'}
              aria-pressed={videoOn}
              onClick={toggleVideo}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {videoOn ? <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3z" /></> : <><path d="M3 8a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v2l5-3v10l-5-3v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 3l18 18" /></>}
              </svg>
            </button>
          </div>
        </div>

        <button type="button" onClick={joinMeeting}>Join meeting</button>
      </section>
    </main>
  )
}
