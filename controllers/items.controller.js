const fs = require('fs')
const path = require('path')
const { sendResponse } = require('../utils/items.utils')

const itemsDbPath = path.join(__dirname,"..", "db", 'items.json')


function getAllItems(req, res) {
    fs.readFile(itemsDbPath, "utf8", (err, items) => {
        if(err) {
            console.log(err)
            return sendResponse(res, 500, false, null, "Internal server error. Could not read items from database!")
        }

        const parsedItems = JSON.parse(items)
        sendResponse(res, 200, true, parsedItems, "Items retrieved successfully!")
   })
}

function getItemById(req, res) {
    const id = req.url.split("/")[2]

    fs.readFile(itemsDbPath, "utf8", (err, data) => {
        if (err) {
            return sendResponse(res, 500, false, null, "Error reading database")
        }

        const items = JSON.parse(data)
        const item = items.find(item => item.id === id)

        if (!item) {
            return sendResponse(res, 404, false, null, "Item not found")
        }

        sendResponse(res, 200, true, item, "Item retrieved successfully")
    })
}


function createItem(req, res) {
    const body = [];

    req.on('data', (chunk) => {
        body.push(chunk)
    })

    req.on('end', () => {
        const itemData = Buffer.concat(body).toString()
        let newItem;
        try {
            newItem = JSON.parse(itemData);
        } catch (err) {
            return sendResponse(res, 400, false, null, "Invalid JSON format in request body");
        }

        // Validation: required fields
        const { id, title, author, year } = newItem;
        if (!id || !title || !author || !year) {
            return sendResponse(res, 400, false, null, "Missing required fields: id, title, author, year!");
        }

        fs.readFile(itemsDbPath, "utf8", (err, data) => {
            if(err) {
                console.log(err)
                return sendResponse(res, 500, false, null, "Internal server error. Could not read items from database!")
            }

            const oldItems = JSON.parse(data)
            const allItems = [...oldItems, newItem]

            fs.writeFile(itemsDbPath, JSON.stringify(allItems, null, 2), (err) => {
                if(err) {
                    console.log(err)
                    return sendResponse(res, 500, false, null, "Internal server error. Could not save item to database!")
                }

                sendResponse(res, 201, true, newItem, "Item created successfully!")
                console.log(newItem)
            })
        }) 
    })
}

function updateItem(req, res) {
    const itemId = req.url.split("/")[2]
    const body = [];

    req.on('data', chunk => {
        body.push(chunk)
    })

    req.on('end', () => {
        const itemData = Buffer.concat(body).toString()

        let detailsToUpdate;
        try {
            detailsToUpdate = JSON.parse(itemData);
        } catch (err) {
            return sendResponse(res, 400, false, null, "Invalid JSON format in request body");
        }

        // Validation: prevent empty update
        if (Object.keys(detailsToUpdate).length === 0) {
            return sendResponse(res, 400, false, null, "Request body is empty, nothing to update");
        }


        fs.readFile(itemsDbPath, "utf8", (err, data) => {
            if (err) {
                console.log(err)
                return sendResponse(res, 500, false, null, "Internal server error. Could not read items from database!")
            }

            const existingData = JSON.parse(data)
            const itemIndex = existingData.findIndex(item => item.id === itemId)

            if (itemIndex === -1) {
                return sendResponse(res, 404, false, null, "Item not found")
            }

            const updatedItem = {...existingData[itemIndex], ...detailsToUpdate}
            existingData[itemIndex] = updatedItem

            fs.writeFile(itemsDbPath, JSON.stringify(existingData, null, 2), (err) => {
                if (err) {
                    console.log(err);
                    return sendResponse(res, 500, false, null, "Internal server error. Could not update item in database!")
                }

                sendResponse(res, 200, true, updatedItem, "Item updated successfully!")
            })
        })
    })
}

function deleteItem(req, res) {
    const id = req.url.split("/")[2]
    
    fs.readFile(itemsDbPath, "utf8", (err, data) => {
        if (err) {
            console.log(err)
            return sendResponse(res, 500, false, null, "Internal server error. Could not read items from database!")
        }

        let items = JSON.parse(data)
        const itemIndex = items.findIndex(item => item.id === id)

        if (itemIndex === -1) {
            return sendResponse(res, 404, false, null, "Item not found")
        }

        const deletedItem = items.splice(itemIndex, 1)[0]

        fs.writeFile(itemsDbPath, JSON.stringify(items, null, 2), (err) => {
            if (err) {
                console.log(err)
                return sendResponse(res, 500, false, null, "Internal server error. Could not delete item from database!")
            }

            sendResponse(res, 200, true, deletedItem, "Item deleted successfully!")
        })
    })
}

module.exports = {
    getAllItems,
    getItemById,
    createItem,
    updateItem,
    deleteItem,
}