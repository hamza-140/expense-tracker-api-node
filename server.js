import "dotenv/config";
import express from "express";
import expenseRoutes from "./routes/expenseRoutes.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use("/api/expenses", expenseRoutes);
app.use("/api/users", userRoutes);

app.get("/", (req, res) => {
  const initialUptime = process.uptime(); // send to client

  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Expense Tracker API Health</title>
        <style>
          body {
            margin: 0;
            padding: 0;
            background: #0d1117;
            font-family: Arial, sans-serif;
            color: #dcdcdc;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
          }

          .card {
            background: #161b22;
            padding: 40px;
            border-radius: 16px;
            width: 90%;
            max-width: 520px;
            text-align: center;
            box-shadow: 0 0 25px rgba(0,0,0,0.4);
            border: 1px solid #30363d;
          }

          h1 {
            color: #58a6ff;
            margin-bottom: 15px;
            font-size: 28px;
          }

          .status {
            margin: 10px 0;
            font-size: 18px;
          }

          .status span {
            color: #3fb950;
            font-weight: bold;
          }

          .mono {
            font-family: 'Consolas', 'Courier New', monospace;
            color: #9da5b4;
          }

          .footer {
            margin-top: 20px;
            font-size: 14px;
            color: #6e7681;
          }
        </style>
      </head>

      <body>
        <div class="card">
          <h1>Expense Tracker API</h1>

          <p class="status">Status: <span>Healthy</span></p>

          <p class="status mono" id="uptime"></p>
          <p class="status mono" id="server-time"></p>

          <div class="footer">© Expense Tracker API</div>
        </div>

        <script>
          let uptime = ${initialUptime};

          function updateUptime() {
            uptime += 1;
            document.getElementById("uptime").innerText =
              "Uptime: " + uptime.toFixed(0) + " seconds";
          }

          function updateTime() {
            const now = new Date();
            document.getElementById("server-time").innerText =
              "Server Time: " + now.toLocaleString();
          }

          updateUptime();
          updateTime();

          setInterval(updateUptime, 1000);
          setInterval(updateTime, 1000);
        </script>
      </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
