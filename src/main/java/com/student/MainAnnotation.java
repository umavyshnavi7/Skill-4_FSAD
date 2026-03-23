package com.student;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;

public class MainAnnotation {
    public static void main(String[] args) {
        AnnotationConfigApplicationContext context = new AnnotationConfigApplicationContext(AppConfig.class);

        System.out.println("=== Annotation Configuration ===");

        Student student = context.getBean(Student.class);
        System.out.println("Constructor Injection: " + student);

        // Demonstrating Setter Injection
        student.setCourse("Data Science");
        student.setYear(4);
        System.out.println("After Setter Injection: " + student);

        context.close();
    }
}
