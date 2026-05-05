const { useState, useEffect } = React;

const ICONS = {
  check: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>,
  alert: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>,
  x: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>,
  refresh: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><polyline points="3 3 3 8 8 8"></polyline></svg>,
  arrowLeft: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>,
  arrowRight: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
};

const decks = {
  'JS Fundamentals': [
    { q: 'What is a closure?', a: 'A function that retains access to its lexical scope, even when the function is executed outside that scope.' },
    { q: 'Explain event delegation.', a: 'Attaching a single event listener to a parent element to manage events for all of its children, taking advantage of event bubbling.' },
    { q: 'What is the difference between == and ===?', a: '== performs type coercion before comparison, whereas === (strict equality) compares both value and type.' },
    { q: 'Explain the "this" keyword in JavaScript.', a: '"this" refers to the object that is currently executing the code. Its value depends on how the function is called.' },
    { q: 'What is Hoisting?', a: 'JavaScript\'s default behavior of moving variable and function declarations to the top of their containing scope during compilation.' }
  ],
  'React Core': [
    { q: 'What is the Virtual DOM?', a: 'A lightweight JavaScript representation of the actual DOM, used by React to optimize rendering by batching updates.' },
    { q: 'Explain the useEffect hook.', a: 'A React hook that lets you perform side effects in functional components, like data fetching or subscriptions.' },
    { q: 'What are React Contexts used for?', a: 'A way to pass data through the component tree without having to pass props down manually at every level.' },
    { q: 'Difference between state and props?', a: 'Props are passed from parent to child and are immutable. State is managed within the component and can change over time.' },
    { q: 'What is a Higher-Order Component (HOC)?', a: 'A function that takes a component and returns a new component, used for reusing component logic.' }
  ],
  'CSS & Styling': [
    { q: 'What is the CSS Box Model?', a: 'A box that wraps around every HTML element, consisting of margins, borders, padding, and the actual content.' },
    { q: 'Explain Flexbox vs Grid.', a: 'Flexbox is designed for 1D layouts (row or column). CSS Grid is designed for 2D layouts (rows and columns simultaneously).' },
    { q: 'What is specificity in CSS?', a: 'The rules browsers use to determine which CSS property value is the most relevant to an element and should be applied.' },
    { q: 'How does "position: absolute" work?', a: 'It positions the element relative to its closest positioned ancestor (not static). It removes the element from the normal document flow.' },
    { q: 'What are media queries?', a: 'A CSS technique introduced in CSS3 to apply styles based on the device\'s characteristics, such as width, height, or orientation.' }
  ],
  'Node.js & Backend': [
    { q: 'What is the Event Loop?', a: 'The mechanism that allows Node.js to perform non-blocking I/O operations by offloading tasks to the system kernel whenever possible.' },
    { q: 'Explain Middleware in Express.', a: 'Functions that have access to the request and response objects, and can modify them or end the request-response cycle.' },
    { q: 'What is a REST API?', a: 'An architectural style for APIs that uses standard HTTP methods and treats resources as URLs, typically returning JSON.' },
    { q: 'Difference between SQL and NoSQL?', a: 'SQL databases are relational and structured (tables). NoSQL databases are non-relational and document/key-value oriented.' },
    { q: 'What is JWT?', a: 'JSON Web Token - a compact, URL-safe means of representing claims to be transferred between two parties, commonly used for auth.' }
  ]
};

function App() {
  const [selectedDeck, setSelectedDeck] = useState(Object.keys(decks)[0]);
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [scores, setScores] = useState({ got: 0, almost: 0, missed: 0 });
  const [session, setSession] = useState([]);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(`flash-${selectedDeck}`);
    const initialCards = stored ? JSON.parse(stored) : decks[selectedDeck];
    setCards(initialCards);
    setIndex(0);
    setFlipped(false);
    setScores({ got: 0, almost: 0, missed: 0 });
    setSession(initialCards.map((c, i) => i));
    setIsFinished(false);
  }, [selectedDeck]);

  useEffect(() => {
    if (cards.length) {
      localStorage.setItem(`flash-${selectedDeck}`, JSON.stringify(cards));
    }
  }, [cards, selectedDeck]);

  const currentCard = cards[session[index]];
  const total = session.length;

  const handleFlip = () => setFlipped(!flipped);

  const nextCard = () => {
    setFlipped(false);
    setTimeout(() => {
      setIndex((index + 1) % total);
    }, 150); // slight delay for smooth flip back
  };

  const prevCard = () => {
    setFlipped(false);
    setTimeout(() => {
      setIndex((index - 1 + total) % total);
    }, 150);
  };

  const shuffle = () => {
    const shuffled = [...session].sort(() => Math.random() - 0.5);
    setSession(shuffled);
    setIndex(0);
    setFlipped(false);
  };

  const rate = (type) => {
    setScores(prev => ({ ...prev, [type]: prev[type] + 1 }));
    if (type === 'missed') {
      const current = session[index];
      const newQueue = [...session];
      newQueue.splice(index + 2, 0, current); // push it slightly back
      setSession(newQueue);
    }

    if (index === session.length - 1) {
      setIsFinished(true);
    } else {
      nextCard();
    }
  };

  const restartSession = () => {
    setIndex(0);
    setFlipped(false);
    setScores({ got: 0, almost: 0, missed: 0 });
    setSession(cards.map((c, i) => i));
    setIsFinished(false);
  };

  if (isFinished) {
    const totalResponses = scores.got + scores.almost + scores.missed;
    const gotPct = totalResponses ? Math.round((scores.got / totalResponses) * 100) : 0;

    return (
      <div id="app">
        <Sidebar decks={decks} selectedDeck={selectedDeck} setSelectedDeck={setSelectedDeck} />
        <div className="main summary-view">
          <div className="summary-card glass-panel">
            <h2>Session Complete!</h2>
            <div className="stats-circle">
              <span className="pct">{gotPct}%</span>
              <span className="label">Mastered</span>
            </div>
            <div className="stats-details">
              <div className="stat-item got">
                {ICONS.check} <span>{scores.got} Got it</span>
              </div>
              <div className="stat-item almost">
                {ICONS.alert} <span>{scores.almost} Almost</span>
              </div>
              <div className="stat-item missed">
                {ICONS.x} <span>{scores.missed} Missed</span>
              </div>
            </div>
            <button className="btn-primary" onClick={restartSession}>
              {ICONS.refresh} Review Deck Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = ((index) / total) * 100;

  return (
    <div id="app">
      <Sidebar decks={decks} selectedDeck={selectedDeck} setSelectedDeck={setSelectedDeck} />

      <div className="main">
        <header className="top-header">
          <h1>{selectedDeck}</h1>
          <div className="progress-container">
            <div className="progress-text">Card {index + 1} of {total}</div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progressPct}%` }}></div>
            </div>
          </div>
        </header>

        <div className="card-area">
          <div className="card-container" onClick={handleFlip}>
            <div className={`card ${flipped ? 'flipped' : ''}`}>
              <div className="face front">
                <span className="card-label">Question</span>
                <p>{currentCard?.q || ''}</p>
              </div>
              <div className="face back">
                <span className="card-label">Answer</span>
                <p>{currentCard?.a || ''}</p>
              </div>
            </div>
          </div>

          <div className="controls">
            <button className="btn-icon" onClick={prevCard} disabled={index === 0} title="Previous">
              {ICONS.arrowLeft}
            </button>
            <button className="btn-icon" onClick={shuffle} title="Shuffle Deck">
              {ICONS.refresh}
            </button>
            <button className="btn-icon" onClick={nextCard} disabled={index === total - 1} title="Next">
              {ICONS.arrowRight}
            </button>
          </div>

          <div className="rating-area glass-panel">
            <h3>How well did you know this?</h3>
            <div className="rating">
              <button className="rate-btn got" onClick={() => rate('got')}>
                {ICONS.check} Got it
              </button>
              <button className="rate-btn almost" onClick={() => rate('almost')}>
                {ICONS.alert} Almost
              </button>
              <button className="rate-btn missed" onClick={() => rate('missed')}>
                {ICONS.x} Missed
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Sidebar({ decks, selectedDeck, setSelectedDeck }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button className="mobile-menu-toggle" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? ICONS.x : <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>}
      </button>
      <div className={`sidebar glass-panel ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>DevCards</h2>
          <p>Interview Prep</p>
        </div>
        <nav className="deck-list">
          {Object.keys(decks).map(deck => (
            <button
              key={deck}
              className={`deck-btn ${deck === selectedDeck ? 'active' : ''}`}
              onClick={() => {
                setSelectedDeck(deck);
                setIsOpen(false);
              }}
            >
              {deck}
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
