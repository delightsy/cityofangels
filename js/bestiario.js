// Conteúdo do livro. Cada criatura ocupa uma abertura: gravura à esquerda, texto à direita.
// Textos provisórios, para dar corpo às páginas enquanto o bestiário é escrito.
export const criaturas = [
  { id: 'serafim', nome: 'Serafim', sub: 'O que arde',
    cores: ['#2a0b12', '#8e2a1c', '#f0a04a'],
    texto: [
      'Tem seis asas. Com duas cobre o rosto, com duas cobre os pés e com duas voa. Ninguém na cidade viu o que há debaixo das quatro primeiras.',
      'Quando passa baixo, os fios dos postes cantam e as sombras giram em volta das pessoas, como ao redor de uma fogueira.'],
    dados: [['Sinal', 'calor sem chama'], ['Hora', 'pouco antes do amanhecer'], ['Cuidado', 'não olhar para cima']] },
  { id: 'querubim', nome: 'Querubim', sub: 'O que guarda',
    cores: ['#071f24', '#1d5a5c', '#d9c98a'],
    texto: [
      'Não é criança nem tem bochechas. Guarda portas, e a espada que traz consigo gira sozinha para todos os lados.',
      'Cada pena das quatro asas tem um olho. Alguns dormem enquanto os outros vigiam, e por isso ele nunca foi surpreendido.'],
    dados: [['Sinal', 'portas que não abrem'], ['Hora', 'qualquer uma'], ['Cuidado', 'pedir licença em voz alta']] },
  { id: 'ophanim', nome: 'Ophanim', sub: 'As rodas',
    cores: ['#10122f', '#39407f', '#f2c66a'],
    texto: [
      'Uma roda dentro de outra roda, e os aros cheios de olhos. Anda nas quatro direções sem precisar se virar.',
      'Quem dirige à noite o confunde com faróis na contramão. A diferença é que os faróis, em algum momento, piscam.'],
    dados: [['Sinal', 'zumbido grave e constante'], ['Hora', 'madrugada, nas vias altas'], ['Cuidado', 'encostar e desligar o carro']] },
  { id: 'vigilante', nome: 'Vigilante', sub: 'O que não dorme',
    cores: ['#24160a', '#a4621f', '#ffe2a0'],
    texto: [
      'Desceu para observar e gostou do que viu. Desde então paira sobre os telhados, um só olho aberto, do tamanho de um estádio.',
      'Ensinou aos homens os metais, as tintas e os espelhos. Dizem que foi por isso que o proibiram de voltar.'],
    dados: [['Sinal', 'espelhos embaçados'], ['Hora', 'do meio-dia ao pôr do sol'], ['Cuidado', 'não aceitar lições']] },
  { id: 'estrela', nome: 'Estrela da Manhã', sub: 'A que caiu',
    cores: ['#150d2b', '#5c2c6b', '#f4b7a0'],
    texto: [
      'Ainda está caindo. A queda é tão longa que, da rua, parece uma estrela parada sobre o horizonte.',
      'As penas chegam antes dela. São pretas, pesadas, e continuam mornas por muitos dias.'],
    dados: [['Sinal', 'penas sobre os carros'], ['Hora', 'a última da noite'], ['Cuidado', 'não fazer pedidos']] },
  { id: 'leviata', nome: 'Leviatã', sub: 'O que espera no mar',
    cores: ['#061a26', '#17566a', '#c8d6a4'],
    texto: [
      'As escamas se fecham tão juntas que nem o ar passa entre elas. Quando se levanta, a maré esquece o caminho da praia.',
      'Não é anjo, mas eles o conhecem pelo nome, e nenhum voa sobre a água enquanto ele está acordado.'],
    dados: [['Sinal', 'o mar recua e demora'], ['Hora', 'maré de lua nova'], ['Cuidado', 'subir, sempre subir']] },
];
