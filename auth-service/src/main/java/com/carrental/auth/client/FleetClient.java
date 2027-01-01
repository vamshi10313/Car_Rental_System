package com.carrental.auth.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "fleet-service", path = "/internal")
public interface FleetClient {

    @PutMapping("/garages/owner/{ownerId}/blocked")
    void setOwnerBlocked(@PathVariable("ownerId") Long ownerId, @RequestParam("blocked") boolean blocked);
}
