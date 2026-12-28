# Monte Seu PC — Plataforma de Montagem de Computadores

Projeto acadêmico desenvolvido para a disciplina de **Desenvolvimento Web**, utilizando a stack **MERN (MongoDB, Express.js, React e Node.js)**.

O **Monte Seu PC** é uma aplicação web para consultar componentes de hardware e criar, visualizar, editar e excluir montagens personalizadas de computadores, com autenticação de usuários e persistência dos dados no MongoDB.

**Repositório:** https://github.com/New-Felipe/trabalho_final_web

## Integrantes

- Heldemar Soares Braga
- Luiz Felipe dos Santos Maciel

## 1. Objetivo do projeto

Desenvolver uma plataforma web que permita ao usuário planejar configurações de computadores por meio de um catálogo de componentes.

A aplicação integra frontend React, API REST em Node.js/Express e banco MongoDB, demonstrando conceitos de desenvolvimento full stack, autenticação, persistência, validação e segurança.

## 2. Funcionalidades implementadas

### 2.1 Autenticação

- Cadastro de usuários.
- Login com e-mail e senha.
- Armazenamento das senhas com hash bcrypt.
- Autenticação baseada em JSON Web Token (JWT).
- Proteção das rotas de gerenciamento de montagens.
- Encerramento da sessão pelo frontend.
- Tratamento de tokens inválidos ou expirados.

### 2.2 Catálogo de componentes

- Listagem de componentes obtidos da API REST.
- Consulta de dados armazenados no MongoDB.
- Filtros por categoria.
- Exibição de nome, marca, descrição e preço.
- Valores formatados em reais (BRL).
- Catálogo ampliado com 30 componentes distribuídos em seis categorias.
- Script de importação de componentes para o banco.

Categorias disponíveis:

- Processadores.
- Placas-mãe.
- Placas de Vídeo.
- Memória RAM.
- Armazenamento.
- Fontes de Alimentação.

### 2.3 Montador de PC

- Seleção de componentes por categoria.
- Substituição e remoção de peças selecionadas.
- Resumo da configuração.
- Cálculo do valor total estimado.
- Indicador de progresso da montagem.
- Campo para identificação da montagem.
- Validação dos dados antes do salvamento.
- Salvamento da configuração no MongoDB mediante autenticação.

### 2.4 Gerenciamento de montagens

- Criação de montagens.
- Listagem das montagens do usuário autenticado.
- Visualização dos componentes de cada montagem.
- Edição do nome e dos componentes.
- Exclusão com confirmação.
- Persistência dos dados após atualizar a página.
- Restrição de acesso às montagens pertencentes a outros usuários.

### 2.5 Recuperação de sessão

Quando o usuário precisa se autenticar durante o processo de montagem, os dados selecionados podem ser preservados temporariamente no `sessionStorage`.

Após o login, o usuário pode retornar ao montador com os dados recuperados. Esse comportamento também foi validado em um cenário de token inválido.

Os dados temporários são removidos após o salvamento bem-sucedido.

## 3. Funcionalidades ainda não implementadas

Algumas ideias fazem parte da evolução planejada do projeto, mas não devem ser confundidas com funcionalidades disponíveis nesta entrega:

- Verificação completa de compatibilidade técnica entre todas as peças. O backend já possui verificações iniciais de soquete e padrões de memória RAM, mas a integração com os alertas do frontend ainda está planejada.
- Detecção automática de gargalos de desempenho.
- Comparação de preços em lojas externas.
- Alertas de alteração de preços.
- Sistema completo de favoritos.
- Assistente virtual com inteligência artificial.

As páginas de **Favoritos** e **Perfil** ainda podem apresentar conteúdo de desenvolvimento.

**Importante:** os preços dos componentes são demonstrativos e não correspondem necessariamente a ofertas reais do mercado.

## 4. Tecnologias utilizadas

### Frontend

- React 19.
- Vite.
- JavaScript (JSX).
- React Router DOM.
- Tailwind CSS.
- Axios.
- Lucide React.

### Backend

- Node.js.
- Express.js.
- Mongoose.
- MongoDB.
- JSON Web Token (JWT).
- Bcrypt.
- Express Validator.
- Helmet.
- CORS.
- Express Mongo Sanitize.
- Dotenv.

### Ferramentas de desenvolvimento

- Git e GitHub.
- VS Code.
- Docker e Docker Compose.
- Google Stitch.
- Figma.
- v0.

## 5. Estrutura do repositório

```text
trabalho_final_web/
│
├── README.md
│
└── monte-seu-pc/
    │
    ├── backend/
    │   ├── src/
    │   │   ├── config/
    │   │   ├── controllers/
    │   │   ├── middlewares/
    │   │   ├── models/
    │   │   ├── routes/
    │   │   ├── app.js
    │   │   └── server.js
    │   │
    │   ├── scripts/
    │   │   └── importComponents.js
    │   │
    │   ├── .env.example
    │   ├── docker-compose.yml
    │   └── package.json
    │
    ├── frontend/
    │   ├── public/
    │   │   └── images/
    │   │
    │   ├── src/
    │   │   ├── components/
    │   │   ├── data/
    │   │   │   └── componentes.json
    │   │   ├── pages/
    │   │   ├── services/
    │   │   │   └── api.js
    │   │   ├── App.jsx
    │   │   └── index.css
    │   │
    │   ├── .env.example
    │   └── package.json
    │
    └── docs/
        ├── screenshots/
        └── README-gerenciador-tarefas.md
```

O projeto preserva alguns arquivos da aplicação MERN utilizada como base inicial de desenvolvimento. O foco desta entrega é o sistema **Monte Seu PC**.

## 6. Pré-requisitos

Para executar a aplicação localmente, são necessários:

- Git.
- Node.js e npm compatíveis com a versão do Vite utilizada.
- Docker Desktop com Docker Compose, ou uma instância acessível do MongoDB.
- Navegador atualizado.
- Editor de texto para configurar os arquivos de ambiente.

Os exemplos abaixo utilizam **Windows PowerShell**. No Linux ou macOS, utilize `npm` em vez de `npm.cmd` e `cp` em vez de `Copy-Item`.

O Docker deve estar iniciado antes de executar os comandos relacionados ao MongoDB.

## 7. Instalação e configuração do zero

### 7.1 Clonar o repositório

Abra um terminal e execute:

```powershell
git clone https://github.com/New-Felipe/trabalho_final_web.git
cd trabalho_final_web
```

A implementação final está na branch principal `main`, que é a branch padrão do repositório.

### 7.2 Instalar as dependências do backend

```powershell
cd monte-seu-pc/backend
npm.cmd ci
```

### 7.3 Configurar o ambiente do backend

Crie o arquivo `.env` a partir do exemplo:

```powershell
Copy-Item .env.example .env
```

Abra o novo arquivo `.env` e configure as variáveis:

```dotenv
PORT=5000

MONGO_PORT=27017
MONGO_URI=mongodb://127.0.0.1:27017/monte-seu-pc
MONGO_URI_TEST=mongodb://127.0.0.1:27017/monte-seu-pc-test

JWT_SECRET=

CLIENT_URL=http://localhost:5173
```

**Atenção:** o campo `JWT_SECRET` precisa receber uma chave forte e aleatória.

Para gerar uma chave, execute:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copie o resultado para o valor de `JWT_SECRET` no arquivo `.env`.

Exemplo de preenchimento:

```dotenv
JWT_SECRET=COLE_AQUI_A_CHAVE_ALEATORIA_GERADA
```

Substitua o texto ilustrativo pela chave realmente gerada. Não utilize o texto de exemplo como chave.

**Nunca envie o arquivo `.env`, credenciais ou chaves JWT para o GitHub.**

### 7.4 Iniciar o MongoDB

**Verificação importante antes de iniciar o backend**

Confirme que o arquivo `monte-seu-pc/backend/.env` foi salvo corretamente e que:

- `JWT_SECRET` contém a chave aleatória gerada, e não está vazia.
- `MONGO_URI` aponta para o MongoDB que será utilizado pela aplicação.
- `MONGO_URI_TEST` aponta para um banco separado, exclusivo para testes.
- `CLIENT_URL` corresponde à porta utilizada pelo frontend.

O arquivo `.env.example` é apenas um modelo. As configurações reais devem ser preenchidas no `.env` da instalação local.

Inicie o backend a partir da pasta `monte-seu-pc/backend`. Após modificar o `.env`, reinicie o servidor para carregar as novas configurações.

Se o cadastro funcionar, mas o login apresentar erro de geração do JWT, verifique se `JWT_SECRET` está preenchida no `.env` correto.
Ainda na pasta `monte-seu-pc/backend`, execute:

```powershell
docker compose up -d
```

O Docker Compose utilizará a imagem `mongo:8.0`, com persistência de dados em um volume Docker.

Para conferir o estado do contêiner:

```powershell
docker compose ps
```

**Caso a porta 27017 esteja ocupada**, altere as seguintes variáveis no `.env`:

```dotenv
MONGO_PORT=27018
MONGO_URI=mongodb://127.0.0.1:27018/monte-seu-pc
MONGO_URI_TEST=mongodb://127.0.0.1:27018/monte-seu-pc-test
```

Depois inicie o MongoDB com o Docker Compose.

A porta configurada em `MONGO_PORT` deve corresponder à porta utilizada nas strings de conexão.

Caso utilize uma instância MongoDB já existente, configure `MONGO_URI` para apontar para essa instância.

### 7.5 Importar os componentes iniciais

Com o MongoDB funcionando, execute:

```powershell
npm.cmd run import:components
```

O script utiliza o catálogo localizado em:

`monte-seu-pc/frontend/src/data/componentes.json`

Ele valida os componentes e importa os dados para o MongoDB.

O processo de importação utiliza operações de atualização com inserção quando necessário, evitando duplicar os registros demonstrativos que já existam com a mesma identificação de nome, marca e categoria.

### Integridade e unicidade do catálogo

O MongoDB utiliza um índice único composto pelos campos
`nome`, `marca` e `categoria`, impedindo o cadastro de componentes
com a mesma identificação.

O importador também oferece:

- Normalização de espaços nos campos `nome` e `marca`.
- Comparação sem diferenciar letras maiúsculas e minúsculas.
- Preservação dos componentes já cadastrados.
- Tratamento de conflitos de unicidade (`E11000`), com tentativas limitadas.
- Proteção contra duplicações em operações concorrentes.

**Importante:** antes de criar o índice em bancos existentes, é
necessário verificar possíveis duplicações. A definição do índice
no Mongoose, isoladamente, não garante que ele já esteja criado
no MongoDB.

Para conhecer as regras, os testes e as limitações dessa
implementação, consulte a
[documentação de unicidade dos componentes](monte-seu-pc/docs/unicidade-componentes.md).

### 7.6 Iniciar o backend

Ainda na pasta `backend`, execute:

```powershell
npm.cmd run dev
```

O servidor deverá iniciar na porta `5000`, desde que ela esteja disponível.

Para verificar o funcionamento, abra:

http://localhost:5000/api/health

Resposta esperada:

```json
{
  "message": "API funcionando."
}
```

Para consultar os componentes importados:

http://localhost:5000/api/components

O endpoint deve retornar uma lista de componentes cadastrados no MongoDB.

Mantenha o terminal do backend aberto.

### 7.7 Instalar as dependências do frontend

Abra outro terminal na raiz do repositório e execute:

```powershell
cd monte-seu-pc/frontend
npm.cmd ci
```

### 7.8 Configurar o ambiente do frontend

Crie o arquivo `.env`:

```powershell
Copy-Item .env.example .env
```

Confira se o conteúdo está assim:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Essa variável identifica o endereço da API consumida pelo frontend.

### 7.9 Iniciar o frontend

Ainda na pasta `frontend`, execute:

```powershell
npm.cmd run dev -- --port 5173 --strictPort
```

Abra no navegador:

http://localhost:5173

A opção `--strictPort` mantém a aplicação na porta configurada, evitando que o Vite escolha automaticamente outra porta.

**Importante sobre CORS:** se for necessário executar o frontend em outra porta, por exemplo `5174`, atualize a variável `CLIENT_URL` do backend para:

```dotenv
CLIENT_URL=http://localhost:5174
```

Depois reinicie o backend e inicie o frontend na porta correspondente.

O endereço do frontend precisa coincidir com a origem autorizada pelo backend.

## 8. Páginas da aplicação

Com a aplicação em execução na porta `5173`:

| Página | Endereço | Descrição |
|---|---|---|
| Início | `/` | Apresentação do projeto e navegação |
| Componentes | `/componentes` | Catálogo e filtros por categoria |
| Montar PC | `/montar-pc` | Seleção de peças e salvamento |
| Cadastro | `/register` | Criação de conta |
| Login | `/login` | Autenticação do usuário |
| Minhas Montagens | `/minhas-montagens` | Listagem, edição e exclusão de montagens |

A página **Minhas Montagens** exige autenticação.

## 9. API REST

A API utiliza o endereço-base:

`http://localhost:5000/api`

### Autenticação

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/auth/register` | Cadastrar usuário |
| POST | `/auth/login` | Autenticar usuário e obter JWT |

### Componentes

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/components` | Listar componentes cadastrados |
| POST | `/components/compatibilidade` | Verificar compatibilidade entre processador, placa-mãe e memória RAM |

O motor de compatibilidade retorna os estados `COMPATIVEL`,
`INCOMPATIVEL` e `NAO_VERIFICADO`, considerando exclusivamente
as regras técnicas implementadas.

Para consultar as regras, os exemplos de requisição e resposta
e as limitações atuais, veja
[Motor de compatibilidade](monte-seu-pc/docs/compatibilidade.md).

### Montagens

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/montagens` | Listar montagens do usuário |
| GET | `/montagens/:id` | Consultar montagem por ID |
| POST | `/montagens` | Criar montagem |
| PUT | `/montagens/:id` | Atualizar montagem |
| DELETE | `/montagens/:id` | Excluir montagem |

As rotas de montagens exigem um token JWT válido no cabeçalho:

```http
Authorization: Bearer SEU_TOKEN_JWT
```

Exemplo de corpo para criar uma montagem:

```json
{
  "nome": "Meu PC Gamer",
  "componentes": [
    "ID_DE_UM_COMPONENTE",
    "ID_DE_OUTRO_COMPONENTE"
  ]
}
```

Os IDs devem corresponder a componentes existentes no MongoDB.

O backend associa a montagem ao usuário autenticado e impede que um usuário consulte, altere ou exclua montagens pertencentes a outro usuário.

## 10. Roteiro de teste funcional

Para verificar o funcionamento da aplicação de ponta a ponta:

1. Acesse `/register` e cadastre um usuário.
2. Acesse `/login` e autentique-se com as credenciais cadastradas.
3. Abra `/componentes` e confira o catálogo obtido da API.
4. Teste os filtros de categorias.
5. Acesse `/montar-pc`.
6. Selecione um ou mais componentes.
7. Informe um nome e salve a montagem.
8. Acesse `/minhas-montagens`.
9. Confirme que a montagem foi listada.
10. Expanda os detalhes e confira os componentes.
11. Edite o nome ou os componentes e salve.
12. Atualize a página para verificar a persistência.
13. Exclua a montagem utilizando a confirmação.
14. Atualize novamente a página e confira a exclusão.
15. Encerre a sessão e tente acessar `/minhas-montagens` sem autenticação.

O comportamento esperado no último passo é o redirecionamento para `/login`.

O sistema também foi testado com token inválido para verificar o tratamento da sessão e a recuperação dos dados de uma montagem ainda não salva.

## 11. Testes automatizados e qualidade

### Backend

Na pasta `monte-seu-pc/backend`, com o MongoDB de testes acessível:

```powershell
npm.cmd test
```

Na validação da entrega, a suíte do backend apresentou:

**34 testes aprovados, 0 falhas e 0 cancelamentos.**

Os testes cobrem modelos, componentes, autenticação exigida nas rotas de montagens, isolamento de dados entre usuários, operações CRUD e tratamento de erros.

Também incluem verificações relacionadas à segurança de `JWT_SECRET` em produção.

**Atenção:** os testes de integração utilizam o banco configurado em `MONGO_URI_TEST` e podem limpar suas coleções. Utilize sempre um banco separado do banco de desenvolvimento. Nunca configure `MONGO_URI_TEST` com a mesma base de dados de `MONGO_URI`.

### Frontend

Na pasta `monte-seu-pc/frontend`, execute:

```powershell
npm.cmd run lint
npm.cmd run build
```

Durante as validações realizadas, o frontend apresentou build concluído com sucesso e lint sem erros, permanecendo dois avisos preexistentes em componentes legados do gerenciador de tarefas.

## 12. Segurança

O projeto utiliza medidas básicas de proteção, incluindo:

- Hash das senhas com bcrypt.
- Autenticação JWT.
- Middleware de autorização nas rotas de montagens.
- Verificação de propriedade dos registros.
- Validação de dados de entrada.
- Sanitização de entradas relacionadas ao MongoDB.
- Configuração de CORS.
- Cabeçalhos de segurança com Helmet.
- Limite de 10 KB no parser JSON.
- Tratamento global de erros HTTP.
- Respostas genéricas para erros internos.
- Proteção dos arquivos `.env` por regras do Git.
- Restrição da configuração JWT em ambiente de produção.

O backend bloqueia a inicialização em produção quando a chave JWT está ausente, corresponde à antiga chave de exemplo ou contém menos de 32 caracteres úteis.

O requisito de comprimento é uma proteção mínima e não substitui a geração de uma chave criptograficamente aleatória.

## 13. Interface e uso de inteligência artificial

A interface foi desenvolvida com o auxílio de ferramentas de prototipação e geração de código, com integração e adaptação ao projeto React existente.

O processo utilizado foi:

**Google Stitch → Figma → v0 → React + Vite**

### Google Stitch

Utilizado para explorar as propostas visuais da aplicação, incluindo a página inicial, o montador e a proposta de favoritos.

[Evidência do Google Stitch](monte-seu-pc/docs/screenshots/stitch-design.PNG)

### Figma

Utilizado para organizar os frames, estudar a navegação e representar diferentes estados de interação.

Também foi criada uma proposta visual para resolução de incompatibilidade entre componentes, mantida como protótipo, sem implementação funcional nesta entrega.

[Evidência do Figma](monte-seu-pc/docs/screenshots/figma-design.PNG)

[Protótipo de resolução de incompatibilidade](monte-seu-pc/docs/screenshots/Figma-Resolucao.PNG)

### v0

Utilizada como apoio na geração de versões iniciais de componentes React, posteriormente revisados e adaptados à estrutura existente.

[Evidência da v0](monte-seu-pc/docs/screenshots/v0-componentes.PNG)

O processo de desenvolvimento também incluiu ajustes manuais, integração com a API, implementação de estados de interface, formulários, autenticação e testes.

## 14. Capturas de tela

Registros visuais do desenvolvimento da aplicação:

| Interface | Desktop | Mobile |
|---|---|---|
| Página inicial | [Visualizar](monte-seu-pc/docs/screenshots/home-desktop.PNG) | [Visualizar](monte-seu-pc/docs/screenshots/home-mobile.PNG) |
| Catálogo de componentes | [Visualizar](monte-seu-pc/docs/screenshots/componentes-desktop.PNG) | [Visualizar](monte-seu-pc/docs/screenshots/componentes-mobile.PNG) |

As capturas registram etapas do desenvolvimento visual. Algumas telas podem ter recebido ajustes posteriores.

## 15. Considerações finais

O **Monte Seu PC** demonstra a integração de uma aplicação MERN por meio de um sistema de consulta e gerenciamento de configurações de computadores.

A entrega contempla frontend React integrado a uma API REST, banco MongoDB, autenticação, validações, proteção de rotas e operações CRUD de montagens.

O desenvolvimento foi organizado com Git e GitHub, utilizando branches, Pull Requests, revisões de código e testes.

O sistema foi construído para execução local e avaliação acadêmica. Funcionalidades mais avançadas de compatibilidade técnica, comparação de preços e assistência virtual permanecem como possibilidades de evolução futura.

---

**Projeto acadêmico — Desenvolvimento Web | 2026**

**Repositório:** https://github.com/New-Felipe/trabalho_final_web
