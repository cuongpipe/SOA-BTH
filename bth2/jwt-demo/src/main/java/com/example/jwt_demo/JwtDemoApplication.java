package com.example.jwt_demo;

import com.example.jwt_demo.entity.User;
import com.example.jwt_demo.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class JwtDemoApplication {

	public static void main(String[] args) {
		SpringApplication.run(JwtDemoApplication.class, args);
	}

	@Bean
	CommandLineRunner seedUsers(UserRepository userRepository, PasswordEncoder encoder) {
		return args -> {
			Object[][] users = {
					{"cuong", "123"},
					{"admin", "123456"}
			};
			for (Object[] u : users) {
				String name = (String) u[0];
				String rawPass = (String) u[1];
				userRepository.findByUserName(name).ifPresentOrElse(
						existing -> {
							existing.setPassword(encoder.encode(rawPass));
							userRepository.save(existing);
						},
						() -> {
							User us = new User();
							us.setUserName(name);
							us.setPassword(encoder.encode(rawPass));
							userRepository.save(us);
						}
				);
			}
		};
	}

}
