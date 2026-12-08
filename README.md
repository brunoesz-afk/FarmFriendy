# FarmFriendy

Jogo de fazenda para navegador, num único arquivo: `publico/index.html` (HTML, CSS e JavaScript puro, sem bibliotecas externas além das fontes do Google).

Abra `publico/index.html` no navegador ou publique a pasta `publico/` com `instalar.sh`.

## O que tem
- Mapa isométrico que cresce com o nível (10×10 no nível 1, +4 por nível até 60×60), com rua, rio, ponte e bosque.
- Campos comprados na Loja: o fazendeiro ara (2 s agachado), você planta, de vez em quando a planta pede água (bônus de XP) e você colhe.
- Sementes (trigo, milho, cenoura, tomate, morango), árvores frutíferas, animais com suas construções (galinheiro, aprisco, estábulo, chiqueiro; 6 por construção) e decorações.
- Celeiro principal com limite de espaço e melhorias com tábuas, pregos e latas de tinta.
- Missões entregues no trator, que viaja e volta com a recompensa.
- Mercado em praça isométrica: vender, comprar sementes, quadro de serviços, chat e contratar ou ser contratado por outros jogadores.

## Salvamento e modo online
- Fora do Claude o jogo roda **offline**: a fazenda fica salva no navegador (localStorage).
- A praça online, o chat e os serviços entre jogadores usam a base de dados compartilhada dos artefatos do Claude (`claude.use("db")`). Hospedado em outro servidor, essas partes ficam desativadas até ligar um back-end próprio.
