const ImageKit = require("@imagekit/nodejs");
const { toFile } = require("@imagekit/nodejs");

const imageKit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
})

async function uploadFile(buffer, fileName){
    const file = await toFile(buffer, fileName);
    const result = await imageKit.files.upload({
        file,
        fileName,
        folder: '/memora/profiles',
        useUniqueFileName: true,
    });
    return result;
}

module.exports = {uploadFile};