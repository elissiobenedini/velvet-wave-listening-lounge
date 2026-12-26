# Velvet Wave Listening Lounge

Crie um Web App (PWA) de player de música estilo cliente do YouTube Music com uma estética moderna, escura e imersiva.

Design e Estética:

• Fundo Imersivo: A capa da música atual (ou uma imagem de destaque da playlist/artista) ocupa a metade superior da tela em tela cheia, com um degradê suave que escurece gradualmente até virar preto profundo (#0D0D0D) na metade inferior.

• Botões Flutuantes (Glassmorphism): Ícones e botões circulares semitransparentes com efeito de desfoque (backdrop-blur) e bordas finas sutis. No topo, um botão de menu à esquerda, foto/avatar no centro e opções à direita. Na lateral direita sobre a imagem de fundo, botões circulares verticais para ações rápidas (curtir/favoritar, adicionar à fila, letras e histórico).

• Tipografia: Títulos grandes e limpos em branco puro com subtítulos em caixa alta e espaçamento entre letras (letter-spacing) para o nome do artista ou álbum.

• Cards com Degradê Suave: Abaixo da área principal, crie cards arredondados (border-radius grande, 24px) com tons terrosos/rosados escuros e translucidez para exibir "Tocar a seguir", "Descobertas" ou "Músicas curtidas", com botões em formato de pílula.

• Barra de Navegação Inferior Flutuante: Uma barra em formato de pílula flutuando na parte inferior com efeito vidro fosco, contendo ícones minimalistas para Início, Explorar, Busca (+), Biblioteca e Perfil. Acima dela, um mini-player compacto quando estiver navegando.

Funcionalidades:

• Integração com a YouTube Data API v3 para buscar músicas, álbuns e playlists reais, e YouTube IFrame Player API para reproduzir o áudio/vídeo.

• Adicione um ícone de configurações discreto onde eu possa colar minha própria YouTube API Key (salva no localStorage do navegador) para o app funcionar imediatamente, mas já deixe músicas de demonstração carregadas caso a chave ainda não tenha sido inserida.

• Tela de player completo com barra de progresso fina e minimalista, controles de play/pause, avançar, voltar, modo aleatório e exibição de letras.

• Configure o manifest.json para que eu possa instalar na tela inicial do celular como um aplicativo (PWA) sem barra de navegador.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://velvet-wave-listening-lounge.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/aa0c59cd-4f5d-5297-bbc3-e858d44dd19e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
