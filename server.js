const http = require('http');
const PORT = 3000;
const Url = require('url');

let users = [
    {
        id: 1,
        name: "Shabahat",
        address: "Delhi"
    },
    {
        id: 2,
        name: "Sumit",
        address: "Delhi"
    },
    {
        id: 3,
        name: "Rohan",
        address: "Delhi"
    }
];

const handleData = (req, res) => {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", (chunk) => (body += chunk.toString()));

        req.on("end", () => {
            try {
                resolve(JSON.parse(body));
            } catch (error) {
                reject(error);
            }
        });
    });
};

const server = http.createServer(async (req, res) => {
    const { method, url } = req;
    const { query, pathname } = Url.parse(url, true);

    res.setHeader("Content-Type", "application/json");

    if (method === 'GET' && pathname === '/users') {
        console.log("GET users =>", users);

        if (query?.id) {
            const requiredUsers = users.filter(ele => ele.id === Number(query.id));
            return res.end(JSON.stringify(requiredUsers));
        }

        return res.end(JSON.stringify(users));
    }

    else if (method === 'GET' && pathname.startsWith('/users/')) {
        const incomingId = pathname.split('/')[2];
        const user = users.find(ele => ele.id === Number(incomingId));

        return res.end(JSON.stringify(user));
    }

    else if (method === 'POST' && pathname === '/users') {
        const body = await handleData(req, res);

        const newUser = {
            id: Date.now(),
            name: body?.name || "Sample User"
        };

        console.log("I reached here", newUser);

        users.push(newUser);
        res.statusCode = 201;

        return res.end(JSON.stringify(users));
    }

    else if (method === 'PUT' && pathname === '/users') {
        const body = await handleData(req, res);
        const { idToChange, name, profession } = body;

        const userToUpdate = users.findIndex((ele) => ele.id === Number(idToChange));
        console.log("userToUpdate", userToUpdate);

        if (userToUpdate === -1) {
            res.statusCode = 404;
            return res.end(JSON.stringify({ message: "User not found" }));
        }

        users[userToUpdate] = {
            ...users[userToUpdate],
            name: name || users[userToUpdate].name,
            profession: profession || users[userToUpdate].profession
        };

        return res.end(JSON.stringify(users[userToUpdate]));
    }

     else if (method === 'DELETE' && pathname.startsWith('/users/')) {

    const incomingId = pathname.split('/')[2];

    const index = users.findIndex(ele => ele.id === Number(incomingId));

    if (index === -1) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ message: "User not found" }));
    }

    users = users.filter(ele => ele.id !== Number(incomingId));

    res.statusCode = 200;
    return res.end(JSON.stringify({
        message: `User with id ${incomingId} deleted successfully`,
        users
    }));
}

    else {
        res.statusCode = 404;
        return res.end(JSON.stringify({ message: "Not Found" }));
    }
});

server.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});

//till now we fetched complete data

// now lets create how to fetch data like id 1, id 2, etc
