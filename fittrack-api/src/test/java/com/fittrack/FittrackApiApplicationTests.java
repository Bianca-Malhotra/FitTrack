package com.fittrack;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class FittrackApiApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private ObjectMapper objectMapper;

	@Test
	void contextLoads() {
	}

	@Test
	@Transactional
	void authenticatedWellnessFlowWorksWithoutGeminiCredentials() throws Exception {
		String email = "integration_" + UUID.randomUUID() + "@example.com";
		String registration = """
				{"name":"Integration User","email":"%s","password":"Password123!"}
				""".formatted(email);

		mockMvc.perform(post("/api/auth/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"name":" ","email":"invalid","password":""}
								"""))
				.andExpect(status().isBadRequest());

		mockMvc.perform(post("/api/auth/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(registration))
				.andExpect(status().isOk());

		mockMvc.perform(get("/api/profile/me"))
				.andExpect(status().is4xxClientError());

		MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"email":"%s","password":"Password123!"}
								""".formatted(email)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.token").isNotEmpty())
				.andReturn();
		JsonNode auth = objectMapper.readTree(
				loginResult.getResponse().getContentAsString());
		String accessToken = auth.get("token").asText();
		String refreshToken = auth.get("refreshToken").asText();

		mockMvc.perform(get("/api/profile/me")
						.header("Authorization", "Bearer " + accessToken))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.email").doesNotExist());

		mockMvc.perform(put("/api/profile/me")
						.header("Authorization", "Bearer " + accessToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"name":"Integration User","age":30,"height":170.0,
								 "startingWeight":75.0,"weight":73.0,"targetWeight":68.0,
								 "fitnessGoal":"Weight Loss","foodPreference":"Vegetarian"}
								"""))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.age").value(30));

		MvcResult goalResult = mockMvc.perform(post("/api/goals")
						.header("Authorization", "Bearer " + accessToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"dailyStepGoal":8000,"dailyWaterGoal":2.5,
								 "dailySleepGoal":8.0,"dailyWorkoutGoal":true}
								"""))
				.andExpect(status().isOk())
				.andReturn();
		long goalId = objectMapper.readTree(
				goalResult.getResponse().getContentAsString())
				.get("id").asLong();

		String today = LocalDate.now().toString();
		MvcResult metricResult = mockMvc.perform(post("/api/daily-metrics")
						.header("Authorization", "Bearer " + accessToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"date":"%s","steps":6500,"caloriesConsumed":1800,
								 "caloriesBurned":300,"waterLiters":2.0,"sleepHours":7.5,
								 "workoutCompleted":true,"mood":"Good","energyLevel":7}
								""".formatted(today)))
				.andExpect(status().isOk())
				.andReturn();
		long metricId = objectMapper.readTree(
				metricResult.getResponse().getContentAsString())
				.get("id").asLong();

		mockMvc.perform(post("/api/meals")
						.header("Authorization", "Bearer " + accessToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"mealName":"Lunch","mealType":"LUNCH","calories":350,
								 "protein":25.0,"carbs":45.0,"fat":8.0,"fiber":4.0,
								 "mealDate":"%s"}
								""".formatted(today)))
				.andExpect(status().isOk());

		mockMvc.perform(get("/api/nutrition/summary")
						.header("Authorization", "Bearer " + accessToken))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.totalCalories").value(350));

		mockMvc.perform(get("/api/goal-progress")
						.header("Authorization", "Bearer " + accessToken))
				.andExpect(status().isOk());
		mockMvc.perform(get("/api/daily-progress")
						.header("Authorization", "Bearer " + accessToken))
				.andExpect(status().isOk());
		mockMvc.perform(get("/api/momentum")
						.header("Authorization", "Bearer " + accessToken))
				.andExpect(status().isOk());
		mockMvc.perform(get("/api/insights/weekly")
						.header("Authorization", "Bearer " + accessToken))
				.andExpect(status().isOk());
		mockMvc.perform(get("/api/insights/monthly")
						.header("Authorization", "Bearer " + accessToken))
				.andExpect(status().isOk());
		mockMvc.perform(get("/api/consistency")
						.header("Authorization", "Bearer " + accessToken)
						.param("metricId", Long.toString(metricId))
						.param("goalId", Long.toString(goalId)))
				.andExpect(status().isOk());

		mockMvc.perform(post("/api/ai/coach")
						.header("Authorization", "Bearer " + accessToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"message":"How can I stay consistent?"}
								"""))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.response").isNotEmpty());

		mockMvc.perform(post("/api/auth/refresh")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"refreshToken":"%s"}
								""".formatted(refreshToken)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.token").isNotEmpty());
	}
}
