import Avatar from "../models/Avatars.js";

const ALLOWED_MIMES = ["image/png", "image/jpeg","image/webp"];
const MAX_SIZE_BYTES = 1* 1024 * 1024;

const detectarMimeReal = (buffer) => {
    if(!buffer || buffer.length < 12) return null;

    if (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a 
    ){
        return "image/png";
    }

    if(buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff){
        return "image/jpeg";
    }
    if (buffer.subarray(0, 4).toString("ascii") === "RIFF" && 
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
    ){
        return "image/webp";
    }
    return null;
};

export const uploadAvatar = async (req, res) => {
    try {
        const { image } = req.body;
        if (!image || typeof image !== "string"){
            return res.status(400).json({ error: "LA FOTO ES OBLIGATORIA"})
        }
        const match = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
        if (!match){
            return res.status(400).json({error: "FORMATO DE IMAGEN DENEGADO"});
        }
        const declaredMime = match[1].toLowerCase();
        const base64Data = match[2];

        if(!ALLOWED_MIMES.includes(declaredMime)) {
            return res.status(400).json({error:"solo se permiten imagenes PNG, JPEG y WEBP"});
        }
        const buffer = Buffer.from(base64Data, "base64");
        const size = buffer.length;

        if(size === 0){
            return res.status(400).json({ error: "SIN FOTO DE PERFIL"});
        }
        
        if(size > MAX_SIZE_BYTES){
            return res.status(413).json({error: "LA IMAGEN SUPERA EL LIMITE DE 1MB"});
        }

        const realMime = detectarMimeReal(buffer);
        if(!realMime || !ALLOWED_MIMES.includes(realMime) || realMime !== declaredMime) {
            return res.status(400).json({error: "REVISA LA EXTENSION DE LA IMAGEN"});
        }

        const userId = req.usuario.id;
        const existing = await Avatar.findOne({where: {userId}});

        if (existing){
            await existing.update({
                mimeType: realMime,
                data: base64Data,
                size,
                updatedAt: new Date(), 
            });
        }else{
            await Avatar.create({
                userId,
                mimeType: realMime,
                data: base64Data,
                size,
                updatedAt: new Date(),
            });
        }

        return res.status(200).json({
            message: "FOTO DE PERFIL ACTUALIZADA",
            image: `data:${realMime};base64,${base64Data}`,
        });
    } catch(error){
        console.error("ERROR AL SUBIR IMAGEN", error);
        return res.status(500).json({ error: "ERROR INTERNO DEL SISTEMA"});
    }
};

export const getAvatar = async (req, res) =>{
    try {
        const userId = req.params.id ? Number(req.params.id) : req.usuario.id;
        const avatar = await Avatar.findOne({where: {userId} });

        if(!avatar) {
            return res.status(404).json({error: "USUARIO SIN FOTO DE PERFIL"});
        }
        return res.status(200).json({ image: `data:${avatar.mimeType};base64,${avatar.data}`,
        });
    }catch(error){
        console.error("ERROR AL OBTENER LA IMAGEN", error);
        return res.status(500).json({ error: "ERROR INTERNO DEL SISTEMA"});
    }
};

export const deleteAvatar = async (req, res) => {
    try{
        const userId = req.usuario.id;
        await Avatar.destroy({ where: {userId}});

        return res.status(200).json({
            message: "FOTO DE PERFIL ELIMINADA",
        });
    }catch(error){
        console.error("ERROR AL ELIMINAR IMAGEN", error);
        return res.status(500).json({ error: "ERROR INTERNO DEL SISTEMA"});
    }
};