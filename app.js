import { createClient } from '@supabase/supabase-js';
import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();


app.use(express.json());


const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY,
);

app.get('/', (req, res) => {
    res.send('<h1>hola desde mi app con supabase</h1>');
});

const PUERTO = 3001;

app.get('/usuarios', async (req, res) => {
   
    const usuarios = await supabase.from('usuarios').select('*');

    if(usuarios.error) {
        return res.status(500).json({ error: error.message });
    }

    res.json(usuarios.data);
});
app.get('/usuarios/:id', async (req, res) => {
    const usuarioId = Number(req.params.id);

    if(!Number.isInteger(usuarioId)) {
        return res.status(400).json({ error: 'Proporciono un Id invalido'});
    }

    const {data, error} = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', usuarioId)
        .maybeSingle();

    if(error) {
        return res.status(500).json({ error: error.message });
    }

    if(!data) {
        return res
        .status(404)
        .json({ error: `Usuario ${usuarioId} no encontrado`});
    }
    
    res.json(data);
});
app.post('/usuarios', async (req, res) => {
    const { nombre } = req.body;

    if (!nombre || typeof nombre !== 'string') {
        return res.status(400).json({
            error: 'El nombre es obligatorio',
        });
    }


    if (nombre.length < 3) {
        return res.status(400).json({
            error: 'El nombre debe tener 3 o mas caracteres',
        });
    }

    const {data, error} = await supabase
        .from('usuarios')
        .insert([{ nombre }])
        .select()   
        .single();

    if(error) {
        return res.status(500).json({ error: error.message });
    }
    res.status(201).json(data);
});
app.put('/usuarios/:id', async (req, res) => {
    const usuarioId = Number(req.params.id);
    const { nombre } = req.body;

    if(!Number.isInteger(usuarioId)) {
        return res.status(400).json({ error: 'Proporciono un Id invalido'});
    }
    
    if(!nombre || typeof nombre !== 'string') {
        return res.status().json({
            error: 'El nombre es obligatorio',
        });
    }

    const {data, error} = await supabase
        .from('usuarios')
        .update({ nombre })
        .eq('id', usuarioId)
        .select()
        .maybeSingle();

    if(error) {
        return res.status(500).json({ error: error.message });
    }

    if(!data) {
        return res.status(404).json({ 
            error: `Usuario ${usuarioId} no encontrado`
        });    
    }
    
    res.json(data);
});
app.delete('/usuarios/:id', async (req, res) => {
    const usuarioId = Number(req.params.id);

    if(!Number.isInteger(usuarioId)) {
        return res.status(400).json({ error: 'Proporciono un Id invalido'});
    }

    const {data, error} = await supabase
        .from('usuarios')
        .delete()
        .eq('id', usuarioId)
        .select()
        .maybeSingle();

    if(error) {
        return res.status(500).json({ error: error.message });
    }

    if(!data) {
        return res.status(404).json({ 
            error: `Usuario ${usuarioId} no encontrado`
        });    
    }
    
    res.status(204).end();
});

app.listen(PUERTO, () => {
    console.log(`Excuchamos la aplicacion http://localhost:${PUERTO}`);
});