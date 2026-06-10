const http = require('http');

http.createServer(function (req, res) {
  res.write("We're doing it buddy! Get Some!!!")
  res.end()
}).listen(3000);

console.log('Server started playa');
