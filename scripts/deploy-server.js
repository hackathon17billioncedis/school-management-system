const http = require("http");
const fs = require("fs");
http
  .createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");
    fs.createReadStream("deploy-payload.json").pipe(res);
  })
  .listen(4547, () => console.log("SERVING 4547"));
