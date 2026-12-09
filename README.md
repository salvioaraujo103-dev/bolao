## Modelagem do Banco de Dados

```mermaid
erDiagram
    USUARIOS ||--o{ OBRA_MEMBROS : "participa"
    OBRAS ||--o{ OBRA_MEMBROS : "possui"
    OBRAS ||--o{ ETAPAS : "dividida_em"
    OBRAS ||--o{ LANCAMENTOS_FINANCEIROS : "gera"
    OBRAS ||--o{ DIARIOS_OBRA : "registra"
    
    ETAPAS ||--o{ LANCAMENTOS_FINANCEIROS : "recebe_custo (opcional)"
    ETAPAS ||--o{ DIARIO_ATIVIDADES : "detalha_execucao"
    
    DIARIOS_OBRA ||--o{ DIARIO_ATIVIDADES : "contem"
    USUARIOS ||--o{ DIARIOS_OBRA : "escreve"
    USUARIOS ||--o{ LANCAMENTOS_FINANCEIROS : "lanca"

    USUARIOS {
        uuid id PK
        string nome
        string email UK
        string senha_hash
        string perfil "ADMIN, ENGENHEIRO, MESTRE, CLIENTE"
        boolean ativo
    }

    OBRAS {
        uuid id PK
        string nome
        string endereco
        string cliente_nome
        date data_inicio
        date data_previsao_fim
        decimal orcamento_total
        decimal percentual_concluido "Calculado via etapas"
        string status "PLANEJAMENTO, EM_ANDAMENTO, PAUSADA, CONCLUIDA"
    }

    OBRA_MEMBROS {
        uuid id PK
        uuid obra_id FK
        uuid usuario_id FK
        string funcao_na_obra "Responsável Técnico, Mestre, Fiscal, Cliente"
    }

    ETAPAS {
        uuid id PK
        uuid obra_id FK
        string nome "Ex: Fundação, Alvenaria, Acabamento"
        int ordem
        decimal peso_percentual "Soma das etapas = 100%"
        decimal percentual_concluido "0 a 100%"
        decimal orcamento_previsto
        date data_inicio_prevista
        date data_fim_prevista
    }

    LANCAMENTOS_FINANCEIROS {
        uuid id PK
        uuid obra_id FK
        uuid etapa_id FK "Nullable (ex: taxa geral da obra)"
        uuid criado_por_id FK
        string tipo "DESPESA, RECEITA_APORTE"
        string categoria "MATERIAL, MAO_DE_OBRA, EQUIPAMENTO, TAXAS"
        string fornecedor
        string descricao
        decimal valor
        date data_competencia
        date data_pagamento "Nullable se pendente"
        string status "PENDENTE, PAGO, ATRASADO"
    }

    DIARIOS_OBRA {
        uuid id PK
        uuid obra_id FK
        uuid autor_id FK
        date data_registro UK "Único por obra/data"
        string clima_manha "SOL, NUBLADO, CHUVA"
        string clima_tarde "SOL, NUBLADO, CHUVA"
        int qtd_pedreiros
        int qtd_serventes
        int qtd_terceirizados
        text observacoes_gerais
        text ocorrencias_impedimentos
    }

    DIARIO_ATIVIDADES {
        uuid id PK
        uuid diario_id FK
        uuid etapa_id FK
        text descricao_servico
        decimal avanco_percentual_dia "Opcional: ajuda a atualizar a etapa"
    }

    ANEXOS {
        uuid id PK
        string entidade_tipo "OBRA, LANCAMENTO, DIARIO"
        uuid entidade_id "ID polimórfico da entidade dona"
        string nome_original
        string storage_key "Caminho no S3/MinIO"
        string content_type "image/jpeg, application/pdf"
        timestamp criado_em
    }
```
