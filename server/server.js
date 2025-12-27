const express = require('express');
const multer = require('multer');
const path = require('path');
const mongoose = require('mongoose');
const {nanoid} = require('nanoid');

//config express
const app = express();

app.use(express.json());

const port = process.env.PORT || 3000;

const URL_DB = process.env.URL_DB;
mongoose.connect(URL_DB,)

.then(() => console.log('DB connected'))
.catch(err => console.log(err));

const FileSchema = new mongoose.Schema({
    filename: String,
    path: String,
    code: {
        type: String,
        unique: true
    },
    createAt: {
        type: Date,
        default: Date.now
    }
})

const FileModel = mongoose.model('File', FileSchema);

const storage =  multer.diskStorage({
    destination: (req , file , cd) => {
        cb(null, 'uploads/')

    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname))
    }
})

const upload = multer({stotage: storage});

app.get('/', (req, res) => {
    res.send('Server is running');
})

app.post('/upload', upload.single('file'), async (req, res) => {
    try{
        if(!req.file){
            return res.status(400).json({message: "Файл не був завантажений"})
        }
        const fileCode = nanoid(6);

        const newFile = new FileModel({
            filename: req.file.filename,
            path: req.file.path,
            code: fileCode

        })

        await newFile.save();

        res.status(201).json({
            code: fileCode,
            message: "Файл успішно завантажено"
        })


    } catch(err){
        console.log(err);
        res.status(500).json({message: "Server error"})
    }
})

app.get('/download/:code', async (req, res) => {
    try{
        const fileData = await FileModel.findOne({code: req.params,code});
        
        if(!fileData){
            return res.status(404).json({message: "Файл не знайдено"})
        }

        res.download(fileData.path, fileData.filename);

    } catch(err){
        console.log(err);
        res.status(500).json({message: "Server error"})
    }
})

app.listen(port, () => {
    console.log(`Server is running on localhost:${port}`);
})