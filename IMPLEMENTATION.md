# JustaPlaneSim — sandbox alpha 0.1

## Disponível

- Next.js, React, TypeScript e React Three Fiber. Aeroporto estilizado inspirado em Guarulhos, não uma reprodução geográfica operacional.
- Duas pistas, ligações de táxi, pátio, terminal, carga, hangares, torre, veículos e aeronaves estáticos.
- Catálogo de 22 aeronaves. Modelos procedurais com dimensões individuais, asas, motores e variantes geométricas. Nenhum modelo é uma reprodução de engenharia.
- Física básica em passo fixo de 1/60 s para 18 aeronaves motorizadas: inércia, empuxo, sustentação, gravidade, arrasto, frenagem, combustível, atitude, estol aproximado, flaps e trem.
- Colisões aproximadas com edifícios, limites da área de teste e critérios simplificados de toque na pista.
- Câmera orbital com pan, rotação, zoom, visão geral e acompanhamento. Comandos de teclado e direcionais por toque; potência no painel de instrumentos.
- GND e TWR automatizados locais: solicitação, emissão e cotejamento determinístico. Autorizações distintas para táxi, decolagem e pouso. APP e ACC têm apenas seleção de canal e transferência simulada.
- Missões de teste de táxi e ciclo de voo, com objetivos físicos, falha por colisão/violação e histórico local. Nenhum XP oficial é concedido.
- Check-in e embarque com validação de voo, passageiro, duplicidade e dependência de check-in; caso de bagagem com transições sequenciais. São tarefas locais de teste, sem NPCs físicos.
- Perfil local versionado, validação de dados e migração mínima v0 → v1. Preferências gráficas, nome, função e aeronave são persistidos. Sessão física e operações de passageiros não sobrevivem a recarregamento.

## Parcial ou planejado

- Balão, ASK 21, paramotor e dirigível: somente modelos visuais, com motores/voo desabilitados. Catálogo não equivale a física implementada.
- Sistemas individuais detalhados, combustível por tanque, efeitos meteorológicos, acústica, animação de flaps, trem com cinemática e hélices animadas: não implementados.
- Aerodinâmica de baixa fidelidade, atmosfera padrão, sem vento. IAS aproximada. Altitude exibida é AGL. Rumo é relativo ao eixo do cenário e não à orientação geográfica real de GRU. Frequências são simuladas.
- Não há colisão precisa entre asas, outros aviões e veículos decorativos; não há ocupação compartilhada nem separação entre múltiplas aeronaves controladas.
- Posição de teste no pátio é genérica para o maior porte; não há atribuição automática de portão por porte.
- Rampa física, marshaller, pushback, veículos dirigíveis e administração: planejados e indisponíveis na interface.
- Carreira oficial, avaliações, desbloqueios, recompensas, licenças e permissões administrativas: requisitos representados, sem concessão de licença ou progressão ativa.
- ILS, VOR, NDB, GNSS, SID/STAR, FMS e piloto automático: não implementados.
- APP/ACC completos, radar ATC, planos de voo, separação de tráfego e cancelamento de autorização: planejados.
- Multiplayer, autenticação e servidor autoritativo: inexistentes nesta versão. Não há jogadores online simulados. O estado TypeScript serializável e o motor independente da UI oferecem uma base de integração, não um protocolo de rede implementado.
- Teclas remapeáveis e joystick analógico: planejados; o celular utiliza direcionais de toque.

## Referência e segurança

Página oficial consultada: https://publicacoes.decea.mil.br/publicacao/mca-100-16 — MCA 100-16, em vigor em 08/05/2025; o portal informa alteração prevista para 26/11/2026. A página de publicação foi verificada; não foi realizada auditoria integral das frases do jogo contra todos os anexos do manual. A biblioteca inicial é uma abstração didática e NÃO declara conformidade oficial. Não usar este jogo para treinamento real.

Dados locais podem ser adulterados. Uma implementação online deverá validar identidade, permissões, progressão, autorizações e física em servidor autoritativo.

## Verificações

Os testes em `lib/sim/engine.test.ts` cobrem catálogo, imobilidade sem motor, validação de cotejamento, ciclo físico C152 com controles numéricos, colisão com edifício, objetivos de missão, recuperação de persistência e bloqueio de física dos modelos visuais. O teste numérico não substitui ensaio manual completo de todas as aeronaves.

Scripts: `pnpm exec tsx --test lib/sim/engine.test.ts`, `pnpm exec tsc --noEmit`, `pnpm build`.

## Relevo regional de São Paulo (experimento)

- Grade derivada de uma cena Copernicus DEM GLO-30 Public (2021), cobrindo latitude aproximada -24 a -23 e longitude -47 a -46; 360 × 360 pontos (aprox. 300 m), média da fonte de 30 m, quantizada ao metro e compactada. Veja `lib/world/data/NOTICE.md` para licença, fonte e reprodução.
- A amostragem bilinear é independente de LOD. O limite da cobertura tem transição suave; fora dela mantém-se o terreno esquemático anterior. A aparência não usa imagens de satélite, cidades nem batimetria real.
- SBGR e SBSP recebem altitude aproximada da grade. Áreas de aeroporto são niveladas ao datum local, com transição gradual para o terreno. Fuselagem, câmeras, veículos e aeroporto usam a mesma referência visual.
- Estado de voo mantém altitude AGL. Em voo autônomo, os alvos usam altura absoluta aproximada (datum do jogo) e uma margem simplificada acima do relevo; não é TAWS, procedimento operacional ou garantia de separação de obstáculos. A antiga física manual não foi reintroduzida.
- Nenhuma rede em tempo de execução é necessária para a grade regional. Orçamento de tiles permanece 102 no celular / 174 no desktop. O Copernicus DEM é um modelo de superfície que pode incluir árvores e infraestrutura; nenhuma precisão de pista ou altitude barométrica certificada é alegada.
