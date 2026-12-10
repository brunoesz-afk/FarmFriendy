# FarmFriendy

Jogo de fazenda para navegador, num único arquivo: `publico/index.html` (HTML, CSS e JavaScript puro, sem bibliotecas externas além das fontes do Google).

Abra `publico/index.html` no navegador ou publique a pasta `publico/` com `instalar.sh`.

## O que tem
- Mapa isométrico que cresce com o nível (10×10 no nível 1, +4 por nível até 60×60), com rua, rio, ponte e bosque.
- Campos comprados na Loja: o fazendeiro ara (2 s agachado), você planta, de vez em quando a planta pede água (bônus de XP) e você colhe.
- Sementes (trigo, milho, cenoura, tomate, morango), árvores frutíferas, animais com suas construções (galinheiro, aprisco, estábulo, chiqueiro; 6 por construção) e decorações.
- **Raças de galinha** que liberam com o nível e a reputação, cada uma com seu produto: galinha comum (ovo), caipira (nível 2, ovo caipira), d'angola (nível 3, ovo de angola), sedosa (nível 4, pena macia), garnisé dourada (nível 5, ovo dourado), galinha negra (nível 6, ovo negro) e arco-íris (ovo arco-íris), que só nasce na chocadeira. Todas dividem o mesmo galinheiro.
- **Chocadeira** (nível 2): junte duas galinhas e, por 30 moedas, choque um ovo por 3 minutos. Nasce uma das raças dos pais, ou às vezes uma raça acima da melhor delas, mesmo antes do nível dela. A arco-íris tem chance quando os dois pais são sedosa ou melhores. A janela mostra as chances e a coleção de raças.
- **Fábricas** (Loja › Fábricas): padaria (pão, bolo), queijaria (queijo, manteiga), tear (tecido, manta) e doceria (suco, geleia, doce de abóbora). Elas transformam produtos do celeiro em itens que valem mais que os ingredientes somados.
- **Prêmio diário**: uma sequência de 7 dias com prêmios cada vez maiores. Se você pular um dia, a sequência volta para o dia 1.
- **Ranking** na praça: os fazendeiros ordenados por reputação, nível ou serviços feitos.
- **Presentes**: no cartão de um vizinho, mande itens do seu celeiro (até 5 por dia). Os 3 primeiros do dia dão +1 de reputação.
- **Pet**: a partir do nível 2 aparece a missão "Ganhe um amigo" (colher 10 vezes, regar 5 plantas com sede e alimentar animais 3 vezes). Ao completar, você escolhe uma de três caixas de presente e ganha um pet sorteado: cachorro, gato, coelho, patinho ou raposinha (a mais rara). Você dá um nome a ele. O pet segue o fazendeiro e, sempre que fica totalmente descansado (8 minutos), ajuda um pouco: rega uma planta com sede, tira uma erva daninha ou cava moedas, uma semente ou uma marmita. Toque no pet para ver o descanso, fazer carinho ou mudar o nome.
- Celeiro principal com limite de espaço e melhorias com tábuas, pregos e latas de tinta.
- Missões entregues no trator, que viaja e volta com a recompensa.
- Mercado em praça isométrica: vender, comprar sementes, quadro de serviços, chat e contratar ou ser contratado por outros jogadores.

## Trabalhar nas fazendas dos vizinhos
Várias coisas só se conseguem ajudando outros jogadores:
- **Materiais** (tábua, prego, lata de tinta, engrenagem): só vêm de serviços. Cada serviço dá 1, ou 2 se você fizer 5 canteiros ou mais. Eles servem para melhorar o celeiro, erguer construções e fazer ferramentas.
- **Ferramentas** na oficina do celeiro: arado de ferro (ara 2× mais rápido), regador grande (rega 2× mais rápido, +1 XP) e cesta de colheita (3 por campo em vez de 2).
- **Sementes raras** (girassol e abóbora): não estão à venda. Vêm como pagamento de donos de nível 4+ e de quem ajuda a limpar pragas.
- **Reputação de 1 a 5 estrelas**: sobe com os serviços. As estrelas liberam animais, construções e árvores, e aumentam o preço máximo que você pode cobrar.
- **Nível travado**: a partir do nível 5, subir exige um número de serviços feitos. Enquanto isso, o XP extra fica guardado.
- **Missões de vizinhança**: fazer serviços, trabalhar canteiros fora da sua fazenda, ajudar vizinhos diferentes e contribuir com encomendas.
- **Encomendas grandes**: a cada hora o mercado pede muitos itens de um produto. Todos contribuem e dividem o prêmio. Se a encomenda não for completada, cada um recebe metade do valor.
- **Pragas**: ervas você mesmo tira; corvos só um vizinho espanta (o botão SOS pede ajuda no quadro). Espantalhos evitam corvos. Se ninguém limpar em 5 minutos, a plantação se perde.
- **Animais doentes** param de produzir. Só um vizinho **tratador** cura, ou o veterinário da vila (80 moedas por animal, 3 minutos).
- **Profissões** (nível 4): lavrador, jardineiro, colhedor e tratador. Na sua especialidade, o serviço para vizinhos paga +50% e dá XP e reputação em dobro.
- **Energia**: cada ação na sua fazenda gasta 1 e recarrega devagar. Trabalhar para vizinhos não gasta energia e ainda rende marmitas, que repõem energia.
- **Ajudar a vila**: até 5 vezes por dia, para quem está sem vizinhos online. Rende menos que um serviço de verdade.

## Salvamento e modo online
- Fora do Claude o jogo roda **offline**: a fazenda fica salva no navegador (localStorage).
- A praça online, o chat e os serviços entre jogadores usam a base de dados compartilhada dos artefatos do Claude (`claude.use("db")`). Hospedado em outro servidor, essas partes ficam desativadas até ligar um back-end próprio.

## Modo online fora do Claude (Supabase + Vercel)
Dentro do Claude, o jogo usa o banco do próprio Claude. No seu site e no APK, ele usa o **Supabase** pelo arquivo `publico/online.js`. As regras do jogo são as mesmas nos dois lugares.

### 1. Supabase (uma vez)
1. Crie um projeto em supabase.com.
2. Em **SQL Editor › New query**, cole o conteúdo de `supabase/setup.sql` e clique em **Run**.
3. Em **Authentication › Sign In / Providers**, ative **Allow anonymous sign-ins**. Assim cada jogador entra só digitando o nome, sem e-mail e sem senha.
4. Em **Project Settings › API** (ou Data API), copie a **Project URL** e a chave **anon** / **publishable**.
5. Coloque os dois valores em `publico/config.js` e envie para o GitHub. Essa chave foi feita para ficar pública: quem protege os dados são as regras do `setup.sql`.

Regras de segurança: qualquer jogador conectado lê os dados. Só você grava a sua fazenda, a sua presença na praça, o seu ranking e o seu perfil. Pedidos de serviço, presentes e chat podem ser criados por qualquer jogador. O chat só pode ser apagado por quem escreveu, e o presente só por quem mandou ou por quem recebeu.

### 2. Vercel
1. Em vercel.com, clique em **Add New › Project** e importe o repositório `FarmFriendy` do GitHub.
2. Deixe **Framework Preset** em *Other*. O `vercel.json` já manda publicar a pasta `publico`.
3. Clique em **Deploy**. Cada envio para o GitHub atualiza o site sozinho.
4. Se quiser um domínio próprio, adicione em **Settings › Domains** (por exemplo `fazenda.fsadesigners.com.br`).

### Como fica para o jogador
- Na primeira vez, o jogo pergunta o nome. Depois, entra sozinho naquele aparelho.
- A conta fica ligada ao navegador ou celular. Se a pessoa limpar os dados do navegador, começa uma fazenda nova.
- Sem internet, o jogo continua no modo offline e volta a sincronizar quando a conexão volta.
- O APK gerado pelo GitHub Actions usa a mesma configuração e também entra online.
- O jogo do Claude e o do Supabase são mundos separados: quem joga em um não aparece no outro.

## Jogar no seu site
Os arquivos de `publico/` são o site inteiro: `index.html`, `manifest.webmanifest`, `sw.js` e a pasta `icons/`. Copie essa pasta para qualquer hospedagem com HTTPS (o `instalar.sh` faz isso no servidor da fsadesigners).
- O jogo abre no navegador e funciona sem internet depois da primeira visita.
- No Android (Chrome), aparece o botão **Instalar o jogo**, ou a opção **Instalar app** no menu ⋮. No iPhone (Safari), use Compartilhar › **Adicionar à Tela de Início**.
- Fora do Claude o jogo roda no **modo offline**: o progresso fica salvo no aparelho, e a praça, o chat, os presentes, o ranking e os serviços entre jogadores não aparecem.
- Quando publicar uma mudança grande, aumente a versão em `CACHE` no `sw.js` (por exemplo `fazendaboa-v2`) para todo mundo receber a atualização.

## APK para Android
A cada mudança em `publico/`, o GitHub Actions (`.github/workflows/apk.yml`) gera o APK sozinho:
1. Abra **Releases** no GitHub e entre em **Fazenda Boa para Android**.
2. Baixe o **FazendaBoa.apk** no celular e abra o arquivo.
3. Se o Android pedir, permita instalar apps dessa fonte.

O APK também roda no modo offline. Ele é assinado com a chave de testes (debug), o que serve para instalar direto no celular. Para publicar na Play Store, é preciso gerar uma versão assinada com uma chave própria.

