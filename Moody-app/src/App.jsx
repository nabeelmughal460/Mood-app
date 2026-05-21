import React, { useState, useEffect, useRef } from 'react';

export default function MoodyJournal() {
  const [entries, setEntries] = useState(() => {
    const saved = localStorage.getItem("My Journal");
    return saved ? JSON.parse(saved) : [];
  });
  const [text, setText] = useState('');
  const [selectedMood, setSelectedMood] = useState('neutral');

  const canvasRef = useRef(null);
  const moodMap = { happy: '😊', neutral: '😐', sad: '😢', stressed: '😫' };

  useEffect(() => {
    localStorage.setItem("My Journal", JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];

    const initCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.5 + 0.2;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x > canvas.width) this.x = 0;
        if (this.x < 0) this.x = canvas.width;
        if (this.y > canvas.height) this.y = 0;
        if (this.y < 0) this.y = canvas.height;
      }
      draw() {
        ctx.fillStyle = `rgba(212, 175, 55, ${this.opacity})`; // Soft Gold
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const initParticles = () => {
      particles = [];
      const count = Math.floor(window.innerWidth / 15);
      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    initCanvas();
    initParticles();
    animate();

    const handleResize = () => {
      initCanvas();
      initParticles();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleSave = () => {
    if (!text.trim()) {
      alert("Kuch likhen pehle!");
      return;
    }
    const newEntry = {
      text: text.trim(),
      mood: selectedMood,
      date: new Date().toISOString()
    };
    setEntries([newEntry, ...entries]);
    setText('');
    setSelectedMood('neutral');
  };

  const handleReset = () => {
    if (window.confirm("Kya aap saari entries delete karna chahte hain?")) {
      setEntries([]);
      setText('');
      setSelectedMood('neutral');
    }
  };

  const moodCounts = { happy: 0, neutral: 0, sad: 0, stressed: 0 };
  entries.forEach(e => {
    if (moodCounts[e.mood] !== undefined) moodCounts[e.mood]++;
  });
  const totalEntries = entries.length || 1;

  return (
    <div style={styles.appContainer}>
      <canvas ref={canvasRef} style={styles.bgParticles} />

      <header style={styles.header}>
        <h1 style={styles.title}>Moody Journal</h1>
      </header>

      <section style={styles.journalInput}>
        <textarea
          style={styles.textarea}
          placeholder="Enter your thoughts and feelings here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        
        <div style={styles.actionRow}>
          <button onClick={handleReset} style={styles.resetBtn}>Reset All</button>
          <button onClick={handleSave} style={styles.saveBtn}>Save Entry</button>
        </div>

        <div style={styles.moodSelector}>
          {Object.keys(moodMap).map((mood) => (
            <button
              key={mood}
              onClick={() => setSelectedMood(mood)}
              style={{
                ...styles.moodBtn,
                ...(selectedMood === mood ? styles.moodBtnSelected : {})
              }}
            >
              {moodMap[mood]}
            </button>
          ))}
        </div>
      </section>

      {/* Entries List */}
      <section style={styles.entriesList}>
        {entries.map((entry, index) => (
          <div key={index} style={styles.entry}>
            <div style={styles.entryHeader}>
              <span style={styles.date}>{new Date(entry.date).toLocaleDateString()}</span>
              <span style={styles.entryMood}>{moodMap[entry.mood]}</span>
            </div>
            <p style={styles.entryText}>{entry.text}</p>
          </div>
        ))}
      </section>

      <section style={styles.analytics}>
        <h2 style={styles.analyticsTitle}>Mood Analytics</h2>
        <div style={styles.chartPlaceholder}>
          {Object.keys(moodCounts).map((mood) => {
            const percentage = (moodCounts[mood] / totalEntries) * 100;
            return (
              <div key={mood} style={styles.barContainer}>
                <span style={styles.barLabel}>{moodMap[mood]} {mood}:</span>
                <div style={styles.barWrapper}>
                  <div style={{ ...styles.bar, width: `${percentage}%` }} />
                </div>
                <span style={styles.barCount}>{moodCounts[mood]}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}


const styles = {
  appContainer: {
    backgroundColor: '#121214', // Clean Deep Charcoal/Off-Black
    color: '#e2e8f0',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '40px 20px',
    fontFamily: '"Inter", sans-serif',
    position: 'relative',
    overflowX: 'hidden',
  },
  bgParticles: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 0,
    pointerEvents: 'none',
  },
  header: {
    zIndex: 1,
    marginBottom: '30px',
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: '#d4af37', // Luxury Matte Gold
    letterSpacing: '1px',
  },
  journalInput: {
    zIndex: 1,
    width: '100%',
    maxWidth: '700px',
    background: 'rgba(26, 26, 30, 0.8)', // Frosty dark card
    backdropFilter: 'blur(16px)',
    padding: '25px',
    borderRadius: '20px',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
    marginBottom: '30px',
  },
  textarea: {
    width: '100%',
    height: '120px',
    // padding: '15px',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    background: '#1a1a1e',
    color: '#f3f4f6',
    resize: 'none',
    fontSize: '1rem',
    outline: 'none',
    transition: 'border-color 0.3s',
  },
  
  actionRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '15px',
  },
  saveBtn: {
    padding: '10px 25px',
    borderRadius: '10px',
    border: 'none',
    background: '#d4af37',
    color: '#121214',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(212, 175, 55, 0.3)',
  },
  resetBtn: {
    padding: '10px 20px',
    borderRadius: '10px',
    border: '1px solid rgba(239, 68, 68, 0.4)',
    background: 'transparent',
    color: '#ef4444',
    fontWeight: '500',
    cursor: 'pointer',
  },
  moodSelector: {
    display: 'flex',
    gap: '15px',
    justifyContent: 'center',
    marginTop: '20px',
  },
  moodBtn: {
    cursor: 'pointer',
    padding: '12px',
    borderRadius: '50%',
    fontSize: '1.8rem',
    border: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(255,255,255,0.03)',
    transition: 'all 0.2s ease',
  },
  moodBtnSelected: {
    background: 'rgba(212, 175, 55, 0.15)',
    borderColor: '#d4af37',
    transform: 'scale(1.15)',
  },
  entriesList: {
    zIndex: 1,
    width: '100%',
    maxWidth: '700px',
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  entry: {
    background: 'rgba(26, 26, 30, 0.6)',
    padding: '20px',
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.04)',
    boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
  },
  entryHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
  },
  date: {
    fontSize: '0.85rem',
    color: '#a1a1aa',
  },
  entryMood: {
    fontSize: '1.5rem',
  },
  entryText: {
    fontSize: '1rem',
    lineHeight: '1.5',
    color: '#e4e4e7',
  },
  analytics: {
    zIndex: 1,
    width: '100%',
    maxWidth: '700px',
    background: 'rgba(26, 26, 30, 0.6)',
    padding: '25px',
    borderRadius: '20px',
    border: '1px solid rgba(255, 255, 255, 0.04)',
    marginTop: '25px',
  },
  analyticsTitle: {
    fontSize: '1.5rem',
    color: '#d4af37',
    marginBottom: '20px',
  },
  chartPlaceholder: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  barContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  barLabel: {
    width: '100px',
    fontSize: '0.9rem',
    color: '#d1d5db',
    textTransform: 'capitalize',
  },
  barWrapper: {
    flex: 1,
    height: '12px',
    background: '#1a1a1e',
    borderRadius: '6px',
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    background: 'linear-gradient(90deg, #d4af37, #aa8413)', // Smooth Gold Gradient
    borderRadius: '6px',
    transition: 'width 0.5s ease-out',
  },
  barCount: {
    width: '30px',
    textAlign: 'right',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
};