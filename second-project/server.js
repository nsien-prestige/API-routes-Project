const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = 8000
const HOSTNAME = 'localhost'

function requestHandler(req, res) {
    let filePath = path.join(__dirname, req.url)

    if (req.url === '/') {
        filePath = path.join(__dirname, 'index.html')
    }

    // Only serve .html files; if not => show 404.html
    if (path.extname(filePath) !== '.html') {
        filePath = path.join(__dirname, '404.html')
    }

    // Try to read the requested file
    fs.readFile(filePath, (err, data) => {
        if (err) {
            // If file not found or any error => show 404.html
            fs.readFile(path.join(__dirname, '404.html'), (err, notFoundPage) => {
                res.writeHead(404, { 'Content-Type': 'text/html' })
                res.end(notFoundPage)
            })
        } else {
            res.writeHead(200, { 'Content-Type': 'text/html' })
            res.end(data)
        }
    })
}


const server = http.createServer(requestHandler)
server.listen(PORT, HOSTNAME, () => {
    console.log(`Server running at http://${HOSTNAME}:${PORT}`)
})