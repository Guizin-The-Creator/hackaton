
-- MySQL Workbench Forward Engineering

SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------
-- Schema mydb
-- -----------------------------------------------------
-- -----------------------------------------------------
-- Schema ecoquiz
-- -----------------------------------------------------

-- -----------------------------------------------------
-- Schema ecoquiz
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS `ecoquiz` DEFAULT CHARACTER SET utf8mb4 ;
USE `ecoquiz` ;

-- -----------------------------------------------------
-- Table `ecoquiz`.`perguntas`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ecoquiz`.`perguntas` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `texto_pergunta` TEXT NOT NULL,
  `categoria` VARCHAR(255) NULL DEFAULT NULL,
  `resposta_correta` VARCHAR(255) NULL DEFAULT NULL,
  `criado_em` DATETIME NULL DEFAULT CURRENT_TIMESTAMP(),
  PRIMARY KEY (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 10
DEFAULT CHARACTER SET = utf8mb4;


-- -----------------------------------------------------
-- Table `ecoquiz`.`respostas`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ecoquiz`.`respostas` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `id_pergunta` INT(11) NULL DEFAULT NULL,
  `texto_resposta` TEXT NOT NULL,
  `correta` TINYINT(1) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `id_pergunta` (`id_pergunta` ASC),
  CONSTRAINT `respostas_ibfk_1`
    FOREIGN KEY (`id_pergunta`)
    REFERENCES `ecoquiz`.`perguntas` (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 37
DEFAULT CHARACTER SET = utf8mb4;


-- -----------------------------------------------------
-- Table `ecoquiz`.`usuarios`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ecoquiz`.`usuarios` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `nome_usuario` VARCHAR(255) NOT NULL,
  `pontuacao` INT(11) NULL DEFAULT 0,
  `criado_em` DATETIME NULL DEFAULT CURRENT_TIMESTAMP(),
  `senha` VARCHAR(255) NOT NULL,
  PRIMARY KEY (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 4
DEFAULT CHARACTER SET = utf8mb4;


SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;



-- Inserir pergunta sobre Oceano
INSERT INTO perguntas (texto_pergunta, categoria)
VALUES ('Qual é o maior oceano do mundo?', 'Oceano');

-- Inserir alternativas para a pergunta de Oceano
INSERT INTO respostas (id_pergunta, texto_resposta, correta)
VALUES
    ((SELECT id FROM perguntas WHERE texto_pergunta = 'Qual é o maior oceano do mundo?' LIMIT 1), 'Oceano Pacífico', TRUE),
    ((SELECT id FROM perguntas WHERE texto_pergunta = 'Qual é o maior oceano do mundo?' LIMIT 1), 'Oceano Atlântico', FALSE),
    ((SELECT id FROM perguntas WHERE texto_pergunta = 'Qual é o maior oceano do mundo?' LIMIT 1), 'Oceano Índico', FALSE),
    ((SELECT id FROM perguntas WHERE texto_pergunta = 'Qual é o maior oceano do mundo?' LIMIT 1), 'Oceano Ártico', FALSE);



-- 4. Categoria: Clima
-- Inserir pergunta sobre Clima
INSERT INTO perguntas (texto_pergunta, categoria)
VALUES ('O que causa o efeito estufa?', 'Clima');

-- Inserir alternativas para a pergunta de Clima
INSERT INTO respostas (id_pergunta, texto_resposta, correta)
VALUES
    ((SELECT id FROM perguntas WHERE texto_pergunta = 'O que causa o efeito estufa?' LIMIT 1), 'Gases como dióxido de carbono', TRUE),
    ((SELECT id FROM perguntas WHERE texto_pergunta = 'O que causa o efeito estufa?' LIMIT 1), 'Radiação solar', FALSE),
    ((SELECT id FROM perguntas WHERE texto_pergunta = 'O que causa o efeito estufa?' LIMIT 1), 'Chuvas ácidas', FALSE),
    ((SELECT id FROM perguntas WHERE texto_pergunta = 'O que causa o efeito estufa?' LIMIT 1), 'Desmatamento', FALSE);

-- 5. Categoria: Sustentabilidade
-- Inserir pergunta sobre Sustentabilidade
INSERT INTO perguntas (texto_pergunta, categoria)
VALUES ('O que é sustentabilidade?', 'Sustentabilidade');

-- Inserir alternativas para a pergunta de Sustentabilidade
INSERT INTO respostas (id_pergunta, texto_resposta, correta)
VALUES
    ((SELECT id FROM perguntas WHERE texto_pergunta = 'O que é sustentabilidade?' LIMIT 1), 'Prática de atender às necessidades do presente sem comprometer as futuras gerações', TRUE),
    ((SELECT id FROM perguntas WHERE texto_pergunta = 'O que é sustentabilidade?' LIMIT 1), 'Uso excessivo de recursos naturais', FALSE),
    ((SELECT id FROM perguntas WHERE texto_pergunta = 'O que é sustentabilidade?' LIMIT 1), 'Aumento de produção industrial a qualquer custo', FALSE),
    ((SELECT id FROM perguntas WHERE texto_pergunta = 'O que é sustentabilidade?' LIMIT 1), 'Consumo irresponsável de energia', FALSE);
