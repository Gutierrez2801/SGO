-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: localhost    Database: sgo_suite
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `sgo_suite`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `sgo_suite` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `sgo_suite`;

--
-- Table structure for table `activities`
--

DROP TABLE IF EXISTS `activities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activities` (
  `id` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activities`
--

LOCK TABLES `activities` WRITE;
/*!40000 ALTER TABLE `activities` DISABLE KEYS */;
INSERT INTO `activities` VALUES ('0e08f20e-6fac-43d6-9183-1d379d2d0fb3','danger','Daniel Gutierrez creo una novedad en Transportadora.','2026-05-07 20:49:44'),('16ab0556-f43f-44e3-bc65-aff3c64671a6','danger','Persona Responsable Debug creo una novedad en Pedidos.','2026-05-16 17:04:50'),('35f84667-f6a7-41e8-bdd7-19650d594dfe','danger','Responsable Post Fix creo una novedad en Pedidos.','2026-05-16 17:17:09'),('6437e964-57ac-457b-94da-fbd7b7a6fddb','danger','jose creo una novedad en Pedidos.','2026-05-21 23:49:24'),('6b3536bb-fe07-49c6-932f-96956a56a421','danger','Andres creo una novedad en Transportadora.','2026-05-05 22:58:47'),('6f08422e-fdbc-41ee-8e73-fe32dea18b30','danger','Maria Gomez creo una novedad en Devoluciones.','2026-05-05 23:53:32'),('7706ae3c-6663-4c5f-a628-d224737873ae','danger','Maria Gomez creo una novedad en Despacho Local.','2026-05-05 23:14:34'),('843c37e0-b4b9-41a2-810d-af4f1512e82e','danger','damian creo una novedad en Transportadora.','2026-05-16 17:18:21'),('8c23feb1-8866-4252-ae64-1476f273fe91','danger','Maria Gomez creo una novedad en Devoluciones.','2026-05-07 02:22:14'),('act-1','success','Pedro cerro una novedad en Transportadora.','2022-05-03 12:00:00'),('act-2','danger','Ana creo una novedad en Devoluciones.','2022-05-02 09:30:00'),('act-3','info','Luis actualizo un pedido en Despacho Local.','2022-05-01 15:10:00'),('b5b543dc-5b6c-4700-b040-11acc036eb03','danger','lorena creo una novedad en Despacho Local.','2026-05-16 17:27:48'),('c306447c-c1eb-4929-a199-d3e5307bf15a','danger','Andrea creo una novedad en Devoluciones.','2026-05-05 22:54:12'),('c4dc2242-789f-4f82-80d9-6c28962a91e3','danger','jose creo una novedad en Despacho Local.','2026-05-20 23:18:40'),('c5e37057-02b7-4d50-b212-b1fdd4145932','danger','Maria Gomez creo una novedad en Devoluciones.','2026-05-07 20:38:15'),('c673a5eb-5af3-4c9b-8aad-87a619baac67','danger','Juan creo una novedad en Pedidos.','2026-05-16 18:11:56'),('ca5bc3f6-46ba-4250-bd31-d6c01846839f','danger','Andrea creo una novedad en Transportadora.','2026-05-22 11:54:33'),('df1a47a5-aafc-4654-ae40-6d3cecb81c50','danger','Laura Responsable creo una novedad en Pedidos.','2026-05-16 16:52:19'),('fc9d70b4-cd8e-42d3-96da-cdfe89beacf3','danger','Maria Gomez creo una novedad en Transportadora.','2026-05-05 23:18:34');
/*!40000 ALTER TABLE `activities` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `app_settings`
--

DROP TABLE IF EXISTS `app_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `app_settings` (
  `setting_key` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `setting_value` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `app_settings`
--

LOCK TABLES `app_settings` WRITE;
/*!40000 ALTER TABLE `app_settings` DISABLE KEYS */;
INSERT INTO `app_settings` VALUES ('admin_title','Suite de Gestion Operativa','2026-05-16 19:50:34'),('default_user_role','Administrador','2026-05-22 01:56:59'),('portal_title','Suite de Gestion Operativa','2026-05-16 20:05:53'),('support_email','soporte@sgo.local','2026-05-16 19:50:34'),('system_name','SGO','2026-05-16 19:50:34');
/*!40000 ALTER TABLE `app_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clients`
--

DROP TABLE IF EXISTS `clients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `clients` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clients`
--

LOCK TABLES `clients` WRITE;
/*!40000 ALTER TABLE `clients` DISABLE KEYS */;
INSERT INTO `clients` VALUES (1,'Cliente A','2026-05-05 23:48:31'),(2,'Cliente B','2026-05-05 23:48:31'),(3,'Cliente C','2026-05-05 23:48:31'),(4,'Cliente D','2026-05-05 23:48:31'),(6,'Cliente Nuevo Editable','2026-05-07 02:22:13'),(7,'ara','2026-05-07 20:38:15'),(9,'Cliente Prueba Responsable','2026-05-16 16:52:19'),(10,'Cliente Debug','2026-05-16 17:04:50'),(11,'Cliente Post Fix','2026-05-16 17:17:08');
/*!40000 ALTER TABLE `clients` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `novedades`
--

DROP TABLE IF EXISTS `novedades`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `novedades` (
  `id` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `remision` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha` date NOT NULL,
  `cliente` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `prioridad` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `responsable` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pendiente',
  `solucion` text COLLATE utf8mb4_unicode_ci,
  `created_by` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_novedades_created_by` (`created_by`),
  KEY `idx_novedades_responsable` (`responsable`),
  CONSTRAINT `fk_novedades_user` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `novedades`
--

LOCK TABLES `novedades` WRITE;
/*!40000 ALTER TABLE `novedades` DISABLE KEYS */;
INSERT INTO `novedades` VALUES ('033c6ec1-9a65-494a-aa4f-704e74cadfdd','444444','2026-05-22','Cliente A','Transportadora','toner malo','Baja','Andrea','Cerrado','','usr-4','2026-05-22 11:54:33','2026-05-23 20:43:16'),('15f164bd-acb7-4c31-abae-249cd4c1b182','54444','2026-05-20','Cliente A','Despacho Local','toner malo','Alta','jose','Cerrado','','usr-4','2026-05-20 23:18:40','2026-05-20 23:20:20'),('23bbb8ba-14d2-438a-a035-92540e49db01','88888','2026-05-16','Cliente C','Despacho Local','horario','Alta','lorena','Cerrado','Solucion aplicada desde la suite del jefe','usr-4','2026-05-16 17:27:48','2026-05-16 18:02:57'),('2aee3a82-ad22-4393-8958-28b35466b01a','CLIENTE-LIBRE-001','2026-05-06','Cliente Nuevo Editable','Devoluciones','Prueba cliente escrito manualmente','Media','Maria Gomez','Pendiente',NULL,'usr-2','2026-05-07 02:22:14','2026-05-16 17:56:09'),('46f6203d-e1c1-488d-97cc-6c71d063fba2','POST-FIX-001','2026-05-16','Cliente Post Fix','Pedidos','Prueba despues de correccion del boton','Alta','Responsable Post Fix','Pendiente',NULL,'usr-4','2026-05-16 17:17:09','2026-05-16 17:56:09'),('499b4573-9483-4625-b6ce-6c38b4260b8d','2222','2026-05-16','Cliente Debug','Pedidos','cambio de deposito','Media','Juan','Pendiente',NULL,'usr-4','2026-05-16 18:11:56','2026-05-16 18:11:56'),('51eb588b-d07d-48d2-ab2c-4379629450ad','12345','2026-05-07','ara','Devoluciones','direccion mal','Alta','Maria Gomez','Pendiente',NULL,'usr-2','2026-05-07 20:38:15','2026-05-16 17:56:09'),('62a72737-a975-4f43-8a03-106bb9052bff','DEBUG-GUARDAR-001','2026-05-16','Cliente Debug','Pedidos','Prueba para revisar boton guardar','Media','Persona Responsable Debug','Pendiente',NULL,'usr-4','2026-05-16 17:04:50','2026-05-16 17:56:09'),('7b8af1ae-d722-46f7-bcb1-efc65b50ada8','12345','2026-05-05','Cliente B','Transportadora','toner malo','Media','Maria Gomez','En Proceso','','usr-2','2026-05-05 23:18:34','2026-05-23 20:43:16'),('8b5e5cd0-9030-4fb2-ae7e-ecc7a73826b8','11111','2026-05-21','Cliente D','Pedidos','mala la direccion','Baja','jose','Pendiente',NULL,'usr-4','2026-05-21 23:49:24','2026-05-21 23:49:24'),('8cd6c285-4f35-4f29-8bfa-451e4b746349','REM-WORK-001','2026-05-05','Cliente B','Despacho Local','Novedad creada desde portal trabajador','Media','Maria Gomez','Pendiente',NULL,'usr-2','2026-05-05 23:14:34','2026-05-16 17:56:09'),('b41a0e8d-37b9-444a-b2c9-a1da9814631e','2233','2026-05-07','ara','Transportadora','tonel malo','Alta','Daniel Gutierrez','En Proceso','','usr-4','2026-05-07 20:49:44','2026-05-23 20:43:16'),('c6d03385-e264-43f4-8c54-9de469d0b858','MYSQL-TEST-001','2026-05-05','Cliente A','Devoluciones','Prueba guardada en MySQL','Alta','Maria Gomez','Pendiente',NULL,'usr-2','2026-05-05 23:53:32','2026-05-16 17:56:09'),('cb4df321-a97d-49a7-b942-5ed92a5776cb','RESP-EDIT-001','2026-05-16','Cliente Prueba Responsable','Pedidos','Prueba responsable editable y creador registrado','Alta','Laura Responsable','Pendiente',NULL,'usr-4','2026-05-16 16:52:19','2026-05-16 17:56:09'),('dfffbff3-97b1-4831-8ae1-14b4769d2aa4','12345','2026-05-02','Cliente D','Transportadora','direccion mal','Media','Andres','Cerrado','','usr-3','2026-05-05 22:58:47','2026-05-23 20:43:16'),('f2925ddf-b679-46f2-99d2-27130b59e939','REM-2026','2022-05-02','Cliente A','Devoluciones','Prueba de guardado desde API','Alta','Andrea','Pendiente',NULL,'usr-2','2026-05-05 22:54:12','2026-05-16 17:56:09'),('fbb68ecd-90e2-4cdb-8208-66282b4ecb5f','12222','2026-05-16','Cliente D','Transportadora','horario','Alta','damian','Cerrado','horario modificado','usr-4','2026-05-16 17:18:21','2026-05-23 20:43:16'),('nov-1005','REM-1005','2022-04-20','Cliente D','Devoluciones','Error de envio','Alta','Andres','Cerrado','','usr-3','2022-04-20 16:45:00','2026-05-20 23:22:33'),('nov-1009','REM-1009','2022-04-25','Cliente C','Devoluciones','Cambio de mercaderia','Baja','Natalia','Cerrado',NULL,'usr-2','2022-04-25 09:20:00','2026-05-16 17:56:09'),('nov-1016','REM-1016','2022-04-28','Cliente B','Devoluciones','Devolucion pendiente','Media','Juan','En Proceso',NULL,'usr-3','2022-04-28 11:10:00','2026-05-16 17:56:09'),('nov-1023','REM-1023','2022-05-01','Cliente A','Devoluciones','Producto defectuoso','Alta','Andrea','Pendiente',NULL,'usr-2','2022-05-01 14:30:00','2026-05-16 17:56:09');
/*!40000 ALTER TABLE `novedades` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `responsables`
--

DROP TABLE IF EXISTS `responsables`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `responsables` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `responsables`
--

LOCK TABLES `responsables` WRITE;
/*!40000 ALTER TABLE `responsables` DISABLE KEYS */;
INSERT INTO `responsables` VALUES (1,'Andrea','2026-05-05 23:48:31'),(2,'Juan','2026-05-05 23:48:31'),(3,'Natalia','2026-05-05 23:48:31'),(4,'Andres','2026-05-05 23:48:32'),(5,'Maria Gomez','2026-05-05 23:48:32'),(9,'Daniel Gutierrez','2026-05-07 20:43:18'),(11,'Laura Responsable','2026-05-16 16:52:19'),(12,'Persona Responsable Debug','2026-05-16 17:04:50'),(13,'Responsable Post Fix','2026-05-16 17:17:08'),(14,'damian','2026-05-16 17:18:20'),(15,'lorena','2026-05-16 17:27:47'),(21,'jose','2026-05-20 23:18:39');
/*!40000 ALTER TABLE `responsables` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('0bb7b3d5-f8aa-41f5-b7df-a8569293e494','Usuario Prueba Admin','usuario.prueba@sgo.local','123456','Trabajador','2026-05-16 19:54:45'),('usr-1','Daniel','daniel@sgo.local','123456','Administrador','2026-05-05 23:48:31'),('usr-2','antonio','antonio@sgo.local','123456','Trabajador','2026-05-05 23:48:31'),('usr-3','yeison','yeison@sgo.local','123456','Trabajador','2026-05-05 23:48:31'),('usr-4','Daniel Gutierrez','daniel.gutierrez@sgo.local','123456','Trabajador','2026-05-07 20:43:18');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'sgo_suite'
--

--
-- Dumping routines for database 'sgo_suite'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-23 15:49:57
