// Configuração pública do app. Nada aqui é segredo: o acesso aos dados é protegido
// pelo login Google + regras do Firestore, e o client_secret da Pluggy fica só no Cloudflare.
window.FIN_CONFIG = {
  firebase: {
    apiKey: "AIzaSyA5npvIGmK7BWZH67HQj5wQ7lr_gCMgq7E",
    authDomain: "controle-financeiro-446ce.firebaseapp.com",
    projectId: "controle-financeiro-446ce",
    storageBucket: "controle-financeiro-446ce.firebasestorage.app",
    messagingSenderId: "639811749883",
    appId: "1:639811749883:web:84523e1ac989f54a5a6d5e"
  },
  allowedEmail: "mmarcelodomingoss@gmail.com",
  worker: "https://controle-financeiro.mmarcelodomingoss.workers.dev" // servidorzinho da Cloudflare (Pluggy)
};
