package com.student;

import org.springframework.context.support.ClassPathXmlApplicationContext;

public class MainXML {
    public static void main(String[] args) {
        ClassPathXmlApplicationContext context = new ClassPathXmlApplicationContext("beans.xml");

        System.out.println("=== XML Configuration ===");

        Student s1 = (Student) context.getBean("studentConstructor");
        System.out.println("Constructor Injection: " + s1);

        Student s2 = (Student) context.getBean("studentSetter");
        System.out.println("Setter Injection:      " + s2);

        context.close();
    }
}
