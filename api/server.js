import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

const API_DIR = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(API_DIR, 'data');
const ASSET_DIR = path.join(API_DIR, '..', 'src', 'assets');
const PORT = process.env.VN_API_PORT || 45050;

const dataFile = (collection) => path.join(DATA_DIR, path.basename(collection) + '.json');

const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		const dir = path.join(ASSET_DIR, path.basename(req.params.fileType));
		fs.mkdirSync(dir, { recursive: true });
		cb(null, dir);
	},
	filename: (req, file, cb) => {
		const ext = file.mimetype.split('/')[1];
		cb(null, path.basename(req.params.fileName) + '.' + ext);
	}
});
const upload = multer({
	storage,
	limits: { fileSize: 2 * 1024 * 1024 }
});

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(DATA_DIR));
// Uploaded assets (character moods, backgrounds...) are served here for previews and the reader.
app.use('/assets', express.static(ASSET_DIR));

const serverError = { status: 500, error: "Server Error", message: "The server didn't respond correctly, please try again later." };

app.get('/api/:collection', (req, res) => {
	const id = req.query.id;
	try {
		let result = JSON.parse(fs.readFileSync(dataFile(req.params.collection)));
		if (id) {
			result = result.find(i => i.id === parseInt(id, 10));
		}
		res.json(result ?? null);
	} catch (e) {
		console.error('[GET]', req.params.collection, e.message);
		res.status(500).json(serverError);
	}
});

app.post('/api/file/:fileType/:fileName', upload.single('asset'), (req, res) => {
	if (!req.file) {
		return res.send({ success: false });
	}
	return res.send({
		success: true,
		fileName: req.file.filename
	});
});

app.post('/api/:operation/:collection', (req, res) => {
	const { collection, operation } = req.params;
	const data = req.body;
	try {
		const json = fs.readFileSync(dataFile(collection));
		const newJson = applyOperationToJSON(json, operation, data);
		fs.writeFileSync(dataFile(collection), newJson, 'utf8');
		res.json(JSON.parse(newJson));
	} catch (e) {
		console.error('[POST] Error on:', collection, operation, e.message);
		res.status(500).json(serverError);
	}
});

app.listen(PORT, () => console.log(`VN Editor API listening on http://localhost:${PORT}`));

function applyOperationToJSON(json, operation, data) {
	let jsTable = JSON.parse(json);
	let itemIndex;
	let finalOp = operation;

	if (data && data.id) {
		itemIndex = jsTable.findIndex(i => i.id === data.id);
		finalOp = operation === "save" && (itemIndex === -1 ? "add" : "update") || operation;
	}
	switch (finalOp) {
		case "add":
			jsTable.push(data);
			break;
		case "update":
			Object.assign(jsTable[itemIndex], data);
			break;
		case "delete":
			jsTable.splice(itemIndex, 1);
			break;
		case "save":
			jsTable = data;
			break;
		default:
			console.error("[Data] " + operation + " on " + (data && data.name) + " failed.");
			break;
	}
	return JSON.stringify(jsTable);
}
