const http = require('http')

const { sendResponse } = require('./utils/items.utils')
const { getAllItems, getItemById, createItem, updateItem, deleteItem } = require('./controllers/items.controller')

const HOSTNAME = 'localhost'
const PORT = 8000

function requestHandler(req, res) {
    if (req.url === '/items/' && req.method === 'GET') {
        getAllItems(req, res)
    } else if (req.url.startsWith('/items/') && req.method === 'GET') {
        getItemById(req, res)
    } else if (req.url === '/items' && req.method === 'POST') {
        createItem(req, res)
    } else if (req.url.startsWith('/items/') && req.method === 'PATCH') {
        updateItem(req, res)
    } else if (req.url.startsWith('/items/') && req.method === 'DELETE') {
        deleteItem(req, res)
    } else {
        sendResponse(res, 404, false, null, "Route not found")
    }
}

const server = http.createServer(requestHandler)

server.listen(PORT, HOSTNAME, () => {
    console.log(`Server running at http://${HOSTNAME}:${PORT}`);
})