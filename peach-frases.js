// Frases fijas de Peach. Cada una tiene su audio ya grabado en voz/ (lista en voz/lista.json).
const FRASES = {
  baila: ['¡Mírame, humano, estoy bailando!', '¡Esta es mi canción favorita, humano!'],
  saluda: ['¡Hola, humano! Soy Peach.', '¡Holiii, humano! Qué bueno verte.'],
  cabeza: ['¡Mira, humano, sin manos!', 'La pelota en mi cabecita. ¡No me muevas!'],
  corre: ['¡Voy corriendo, humano!', '¡Allá voy, allá voy!'],
  agarra: ['¡Yo la agarro, humano!', '¡Esa pelota es mía!'],
  lanza: ['¡Ahí te va, humano!', '¡Atrápala, humano!'],
  salta: ['¡Wiii! ¿Viste qué alto, humano?', '¡Brinco!'],
  duerme: ['Me dio sueñito, humano. Buenas noches.', 'Voy a cerrar mis ojitos un ratito.'],
  ven: ['¡Ya voy contigo, humano!', 'Aquí estoy, humano.'],
  para: ['Ya me quedo quietecito, humano.', 'Está bien, humano, me calmo.'],
  vueltas: ['¡Mírame correr, humano!', '¡No me alcanzas, humano!'],
  gira: ['¡Giro, giro, giro!', '¡Mira mi vueltita, humano!'],
  aplaude: ['¡Bravo, humano, bravo!', '¡Un aplauso para ti, humano!'],
  come: ['¡Mmm, qué rico! Ñam ñam.', 'Gracias por la comida, humano.'],
  beso: ['¡Un besito para ti, humano!', '¡Yo también te quiero, humano!'],
  risa: ['¡Ja, ja, ja! Qué risa, humano.', '¡Ji, ji, ji!']
};
const DICHOS = {
  llegue: ['¡Llegué, humano!'], tengo: ['¡La tengo, humano!'],
  cosquillas: ['¡Ji, ji! Me haces cosquillas, humano.', '¡Uh uh ah! Hola, humano.'],
  como: ['¡Muy bien, humano! Contento de que estés aquí. ¿Y tú?'],
  nombre: ['Soy Peach, humano. Significa durazno en inglés.'],
  carino: ['¡Aaaw, humano! Yo también te quiero mucho.'],
  hago: ['Estoy en mi jardín cuidando mi pelota, humano.'],
  gracias: ['¡De nada, humano!'],
  triste: ['Ay, humano. Si quieres te hago un bailecito para que sonrías.'],
  comida: ['¡Mmm! A mí me encantan los duraznos, humano.'],
  otro: ['Te escucho, humano. Cuéntame más.', '¡Uh uh! Dime otra cosa, humano.', 'Humano, ¿quieres que baile o que agarre la pelota?']
};
if (typeof module !== 'undefined') module.exports = { FRASES, DICHOS };
