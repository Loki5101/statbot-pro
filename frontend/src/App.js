import React, { useState } from "react";
import "./App.css";
import jsPDF from "jspdf";

function App() {

  // =========================
  // STATES
  // =========================

  const [showResults, setShowResults] = useState(false);

  const [isLogin, setIsLogin] = useState(true);

  const [username, setUsername] = useState("");

  const [password, setPassword] = useState("");

  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  const [file, setFile] = useState(null);

  const [question, setQuestion] = useState("");

  const [result, setResult] = useState("");

  const [chart, setChart] = useState("");

  const [loading, setLoading] = useState(false);

  // =========================
  // SIGNUP
  // =========================

  const signup = async () => {

    try {

      const formData = new FormData();

      formData.append("username", username);

      formData.append("password", password);

      const response = await fetch(
        "http://127.0.0.1:8000/signup",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      alert(data.message);

      setIsLogin(true);

    } catch (error) {

      console.log(error);

      alert("Signup failed");
    }
  };

  // =========================
  // LOGIN
  // =========================

  const login = async () => {

    try {

      const formData = new FormData();

      formData.append("username", username);

      formData.append("password", password);

      const response = await fetch(
        "http://127.0.0.1:8000/login",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      console.log(data);

      if (data.token) {

        localStorage.setItem(
          "token",
          data.token
        );

        setToken(data.token);

        alert("Login successful");

      } else {

        alert(data.message);
      }

    } catch (error) {

      console.log(error);

      alert("Login failed");
    }
  };

  // =========================
  // LOGOUT
  // =========================

  const logout = () => {

    localStorage.removeItem("token");

    setToken("");

    setResult("");

    setChart("");

    alert("Logged out");
  };

  // =========================
  // FILE SELECT
  // =========================

  const handleFile = (e) => {

    setFile(e.target.files[0]);
  };

  // =========================
  // ANALYZE CSV
  // =========================

  const analyzeCSV = async () => {

    if (!file) {

      alert("Upload CSV file");

      return;
    }

    if (!question) {

      alert("Enter question");

      return;
    }

    try {

      setLoading(true);

      const formData = new FormData();

      formData.append("file", file);

      formData.append("question", question);

      const response = await fetch(
        "http://127.0.0.1:8000/analyze",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      console.log(data);

      if (data.answer) {

        setResult(data.answer);

       setShowResults(true);

      } else {

        setResult("No AI response");
      }

      if (data.chart) {

        setChart(data.chart);
      }

    } catch (error) {

      console.log(error);

      setResult("Backend connection failed");

    } finally {

      setLoading(false);
    }
  };



  // =========================
  // PDF DOWNLOAD FUNCTION
  // =========================

  const downloadPDF = () => {

    const doc = new jsPDF();

    doc.setFontSize(20);

    doc.text(
      "StatBot Pro - AI Report",
      20,
      20
    );

    doc.setFontSize(12);

    const splitText = doc.splitTextToSize(
      result,
      170
    );

    doc.text(
      splitText,
      20,
      40
    );

    doc.save("AI_Report.pdf");
  };


  // =========================
  // LOGIN PAGE
  // =========================

  if (!token) {

    return (

      <div className="auth-container">

        <div className="auth-card">

          <h1>📊 StatBot Pro</h1>

          <h2>
            {
              isLogin
                ? "Login"
                : "Signup"
            }
          </h2>

          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value)
            }
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

          {
            isLogin
              ? (
                <button onClick={login}>
                  Login
                </button>
              )
              : (
                <button onClick={signup}>
                  Signup
                </button>
              )
          }

          <p
            onClick={() =>
              setIsLogin(!isLogin)
            }
          >

            {
              isLogin
                ? "Create Account"
                : "Already have account?"
            }

          </p>

        </div>

      </div>
    );
  }

  // =========================
  // DASHBOARD
  // =========================

  if (showResults) {

  return (

    <div className="results-page">

      <div className="results-card">

        <h1>🤖 AI Insights</h1>

        <div className="result-text">

          {result}

        </div>

        {
          chart && (
            <img
              src={chart}
              alt="chart"
            />
          )
        }

        <button onClick={downloadPDF}>
  Download PDF Report
</button>
        <button
          onClick={() =>
            setShowResults(false)
          }
        >

          ← Back

        </button>

      </div>

    </div>
  );
}

  return (

    <div className="dashboard">

      <div className="title">

        <h1>📊 StatBot Pro</h1>

        <p>
         Agentic AI System For Automated Data Analytics      
           </p>


      </div>

      <div className="container">

        {/* ========================= */}
        {/* LEFT */}
        {/* ========================= */}

        <div className="card">

          <h2>📂 Upload CSV</h2>

          <input
            type="file"
            accept=".csv"
            onChange={handleFile}
          />

          {
            file && (
              <p className="filename">
                {file.name}
              </p>
            )
          }

          <textarea
            placeholder="Ask AI about your dataset..."
            value={question}
            onChange={(e) =>
              setQuestion(e.target.value)
            }
          />

          <button onClick={analyzeCSV}>

            {
              loading
                ? "Analyzing..."
                : "Analyze CSV"
            }

          </button>

        </div>



        {/* ========================= */}
        {/* RIGHT */}
        {/* ========================= */}

        <div className="card">

          <h2>🤖 AI Insights</h2>

          <div className="result">

            {
              result
                ? result
                : "AI results will appear here..."
            }

          </div>

          {
            chart && (
              <img
                src={chart}
                alt="chart"
              />
            )
          }

          

        </div>

      </div>
      <div className= "Logout">
      <button onClick={logout}>
          Logout
        </button>
        </div>


    </div>
    
  );
}

export default App;