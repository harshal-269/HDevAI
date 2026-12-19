package com.hdev.HDevAI.config;

import com.hdev.HDevAI.controller.HDevController;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;


@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final HDevController hDevController;

    public WebSocketConfig(HDevController hDevController) {
        this.hDevController = hDevController;
    }


    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(hDevController,"/chat").setAllowedOrigins("*");
    }
}