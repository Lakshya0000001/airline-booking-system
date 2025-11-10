import React, { useState } from 'react';
import './App.css';

const FAKE_FLIGHTS = [
  { id: 1, flightNumber: 'IN1324', departure: 'Delhi', arrival: 'Mumbai', date: '2025-11-12', seatClass: 'Economy', price: 3500, airline: "IndiGo" },
  { id: 2, flightNumber: 'UK5402', departure: 'Bangalore', arrival: 'Chennai', date: '2025-11-13', seatClass: 'Business', price: 6500, airline: "Vistara" },
  { id: 3, flightNumber: 'AI209', departure: 'Kolkata', arrival: 'Pune', date: '2025-11-15', seatClass: 'Economy', price: 4800, airline: "Air India" }
];

function App() {
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [logEmail, setLogEmail] = useState('');
  const [logPassword, setLogPassword] = useState('');
  const [token, setToken] = useState('');
  const [showFlightPage, setShowFlightPage] = useState(false);
  const [message, setMessage] = useState('');

  const [selectedFlight, setSelectedFlight] = useState(null);
  const [paymentStep, setPaymentStep] = useState(false);
  const [paymentInput, setPaymentInput] = useState('');
  const [bookSuccess, setBookSuccess] = useState(false);

  const register = async (e) => {
    e.preventDefault();
    setMessage('');
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: regName, email: regEmail, password: regPassword }),
    });
    const data = await res.json();
    setMessage(data.msg || JSON.stringify(data));
  };

  const login = async (e) => {
    e.preventDefault();
    setMessage('');
    const res = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: logEmail, password: logPassword }),
    });
    const data = await res.json();
    if (data.token) {
      setToken(data.token);
      setShowFlightPage(true);
    }
    setMessage(data.msg || JSON.stringify(data));
  };

  const startBooking = (flight) => {
    setSelectedFlight(flight);
    setPaymentStep(true);
    setMessage('');
    setBookSuccess(false);
  };

  const fakePayAndBook = async (e) => {
    e.preventDefault();
    if (!token) return setMessage('Please login first.');
    setMessage('Processing payment...');
    const res = await fetch('http://localhost:5000/api/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token,
      },
      body: JSON.stringify(selectedFlight)
    });
    await res.json();
    setTimeout(() => {
      setBookSuccess(true);
      setPaymentStep(false);
      setSelectedFlight(null);
      setMessage('');
    }, 800);
  };

  if (!showFlightPage) {
    return (
      <div className="main-container">
        <div className="card login-card">
          <h2>Register</h2>
          <form onSubmit={register}>
            <input placeholder="Name" value={regName} onChange={e => setRegName(e.target.value)} /><br />
            <input placeholder="Email" value={regEmail} onChange={e => setRegEmail(e.target.value)} /><br />
            <input placeholder="Password" type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} /><br />
            <button type="submit" className="main-btn">Register</button>
          </form>
        </div>
        <div className="card login-card" style={{ marginTop: 22 }}>
          <h2>Login</h2>
          <form onSubmit={login}>
            <input placeholder="Email" value={logEmail} onChange={e => setLogEmail(e.target.value)} /><br />
            <input placeholder="Password" type="password" value={logPassword} onChange={e => setLogPassword(e.target.value)} /><br />
            <button type="submit" className="main-btn">Login</button>
          </form>
          {message && <div className="feedback">{message}</div>}
        </div>
      </div>
    );
  }

  // After login: flight selection --> mock payment --> booking confirmation
  return (
    <div className="main-container">
      <h1 className="header-brand">✈️ SkyFly - Book Your Flight</h1>

      {!selectedFlight && !paymentStep && !bookSuccess && (
        <div className="flights-section">
          <h2>Available Flights</h2>
          <div className="flights-grid">
            {FAKE_FLIGHTS.map(f => (
              <div className="flight-card" key={f.id}>
                <div className="airline">{f.airline}</div>
                <div className="route">
                  <span>{f.departure}</span>
                  <span className="arrow">→</span>
                  <span>{f.arrival}</span>
                </div>
                <div className="flight-detail"><b>Flight:</b> {f.flightNumber}</div>
                <div className="flight-detail"><b>Date:</b> {f.date}</div>
                <div className="flight-detail"><b>Class:</b> {f.seatClass}</div>
                <div className="price">₹{f.price}</div>
                <button className="main-btn" onClick={() => startBooking(f)}>Book Now</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {paymentStep && selectedFlight && (
        <form className="card pay-card" onSubmit={fakePayAndBook}>
          <h3>Payment Gateway (Fake)</h3>
          <div>
            <div><b>Flight:</b> {selectedFlight.flightNumber}</div>
            <div><b>Route:</b> {selectedFlight.departure} → {selectedFlight.arrival}</div>
            <div><b>Date:</b> {selectedFlight.date}</div>
            <div><b>Class:</b> {selectedFlight.seatClass}</div>
            <div style={{ margin: "10px 0"}}><b>Total: ₹{selectedFlight.price}</b></div>
          </div>
          <input
            placeholder="Your Card/UPI (mock)"
            value={paymentInput}
            required
            onChange={e => setPaymentInput(e.target.value)}
            style={{ width: 280, marginBottom: 16 }}
          /><br />
          <button className="main-btn" type="submit">Pay & Confirm Booking</button>
        </form>
      )}

      {bookSuccess && (
        <div className="book-success card">
          <h2>🎉 Booking Successful!</h2>
          <p>Your seat has been reserved.<br />Have a great journey with SkyFly!</p>
          <button className="main-btn" onClick={() => setBookSuccess(false)}>Book Another Flight</button>
        </div>
      )}

      {message && <div className="feedback">{message}</div>}
    </div>
  );
}

export default App;
