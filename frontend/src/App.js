import { useState, useEffect } from "react";
import axios from "axios";

function App() {
  const [num1, setNum1] = useState("");
  const [num2, setNum2] = useState("");
  const [operator, setOperator] = useState("+");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [editId, setEditId] = useState(null);

  // ➤ Fetch history
  const fetchHistory = async () => {
    const res = await axios.get("http://localhost:5000/api/history");
    setHistory(res.data);
  };

  // ➤ Calculate / Update
  const calculate = async () => {
    if (editId) {
      // Update existing entry
      await axios.put(`http://localhost:5000/api/history/${editId}`, {
        num1: Number(num1),
        num2: Number(num2),
        operator,
      });
      setEditId(null);
    } else {
      // Create new entry
      const res = await axios.post("http://localhost:5000/api/calculate", {
        num1: Number(num1),
        num2: Number(num2),
        operator,
      });
      setResult(res.data.result);
    }
    fetchHistory();
    setNum1("");
    setNum2("");
  };

  // ➤ Delete entry
  const deleteEntry = async (id) => {
    await axios.delete(`http://localhost:5000/api/history/${id}`);
    fetchHistory();
  };

  // ➤ Edit entry
  const editEntry = (h) => {
    setNum1(h.num1);
    setNum2(h.num2);
    setOperator(h.operator);
    setEditId(h._id);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h2 style={{ color: "#333" }}>🧮 MERN Calculator</h2>

      <input
        type="number"
        value={num1}
        onChange={(e) => setNum1(e.target.value)}
        placeholder="First number"
        style={{ marginRight: "10px" }}
      />
      <select
        value={operator}
        onChange={(e) => setOperator(e.target.value)}
        style={{ marginRight: "10px" }}
      >
        <option value="+">+</option>
        <option value="-">-</option>
        <option value="*">*</option>
        <option value="/">/</option>
      </select>
      <input
        type="number"
        value={num2}
        onChange={(e) => setNum2(e.target.value)}
        placeholder="Second number"
        style={{ marginRight: "10px" }}
      />
      <button onClick={calculate} style={{ marginRight: "10px" }}>
        {editId ? "Update" : "Calculate"}
      </button>

      <h3>Result: {result}</h3>

      <h3>History</h3>
      <ul>
        {history.map((h) => (
          <li key={h._id}>
            {h.num1} {h.operator} {h.num2} = {h.result}{" "}
            <button onClick={() => editEntry(h)}>✏️ Edit</button>
            <button onClick={() => deleteEntry(h._id)}>❌ Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
