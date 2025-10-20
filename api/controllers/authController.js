const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const users = require('../data/users');

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1h' });
};

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'name, email e password são obrigatórios' });

    const existing = users.find(u => u.email === email.toLowerCase());
    if (existing) return res.status(409).json({ message: 'Usuário já existe' });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = {
      id: users.length + 1,
      name,
      email: email.toLowerCase(),
      passwordHash
    };
    users.push(user);

    const token = generateToken({ id: user.id, email: user.email });
    res.status(201).json({ message: 'Usuário criado', token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erro interno' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email e password são obrigatórios' });

    const user = users.find(u => u.email === email.toLowerCase());
    if (!user) return res.status(401).json({ message: 'Credenciais inválidas' });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(401).json({ message: 'Credenciais inválidas' });

    const token = generateToken({ id: user.id, email: user.email });
    res.json({ message: 'Logado com sucesso', token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erro interno' });
  }
};

exports.profile = (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'Usuário não encontrado' });

  res.json({ id: user.id, name: user.name, email: user.email });
};
