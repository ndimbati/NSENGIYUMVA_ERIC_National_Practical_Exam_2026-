CREATE DATABASE IF NOT EXISTS HRMS;
USE HRMS;

CREATE TABLE IF NOT EXISTS Department (
  DepartmentID INT AUTO_INCREMENT PRIMARY KEY,
  DepartmentName VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS Positions (
  PositionID INT AUTO_INCREMENT PRIMARY KEY,
  PosName VARCHAR(100) NOT NULL,
  RequiredQualification VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS Employee (
  EmpID INT AUTO_INCREMENT PRIMARY KEY,
  EmpFirstName VARCHAR(100) NOT NULL,
  EmpLastName VARCHAR(100) NOT NULL,
  EmpGender ENUM('Male','Female','Other') NOT NULL,
  EmpDateOfBirth DATE NOT NULL,
  EmpEmail VARCHAR(150) UNIQUE NOT NULL,
  EmpTelephone VARCHAR(20),
  EmpAddress VARCHAR(255),
  EmpHireDate DATE NOT NULL,
  EmpStatus ENUM('active','on leave','left','blacklisted','deceased','on mission') NOT NULL DEFAULT 'active',
  DepartmentID INT,
  PositionID INT,
  FOREIGN KEY (DepartmentID) REFERENCES Department(DepartmentID),
  FOREIGN KEY (PositionID) REFERENCES Positions(PositionID)
);

CREATE TABLE IF NOT EXISTS Users (
  UserID INT AUTO_INCREMENT PRIMARY KEY,
  UserName VARCHAR(100) NOT NULL UNIQUE,
  Password VARCHAR(255) NOT NULL,
  EmpID INT UNIQUE,
  FOREIGN KEY (EmpID) REFERENCES Employee(EmpID)
);
