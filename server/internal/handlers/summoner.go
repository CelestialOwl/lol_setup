package handlers

import (
	"net/http"
	"strconv"

	"lol-match-tracker/internal/models"
	"lol-match-tracker/internal/services"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
)

type SummonerHandler struct {
	summonerService *services.SummonerService
	validator       *validator.Validate
}

func NewSummonerHandler(summonerService *services.SummonerService) *SummonerHandler {
	return &SummonerHandler{
		summonerService: summonerService,
		validator:       validator.New(),
	}
}

// GetSummoner handles GET /api/summoner — returns profile only (fast).
func (h *SummonerHandler) GetSummoner(c *gin.Context) {
	var req models.SearchRequest
	req.GameName = c.Query("gameName")
	req.TagLine = c.Query("tagLine")
	req.Region = c.DefaultQuery("region", "na1")

	if err := h.validator.Struct(req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "Validation failed",
			Message: err.Error(),
			Code:    http.StatusBadRequest,
		})
		return
	}

	response, err := h.summonerService.GetSummonerProfile(c.Request.Context(), req.GameName, req.TagLine, req.Region)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "Failed to fetch summoner profile",
			Message: err.Error(),
			Code:    http.StatusInternalServerError,
		})
		return
	}

	c.JSON(http.StatusOK, response)
}

// GetMatchHistory handles GET /api/summoner/:puuid/matches
func (h *SummonerHandler) GetMatchHistory(c *gin.Context) {
	puuid := c.Param("puuid")
	if puuid == "" {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error: "PUUID is required",
			Code:  http.StatusBadRequest,
		})
		return
	}
	region := c.DefaultQuery("region", "na1")

	start := 0
	if startStr := c.Query("start"); startStr != "" {
		parsed, err := strconv.Atoi(startStr)
		if err != nil || parsed < 0 {
			c.JSON(http.StatusBadRequest, models.ErrorResponse{
				Error:   "Invalid start parameter",
				Message: "start must be a non-negative integer",
				Code:    http.StatusBadRequest,
			})
			return
		}
		start = parsed
	}

	limit := 10
	if limitStr := c.Query("limit"); limitStr != "" {
		parsed, err := strconv.Atoi(limitStr)
		if err != nil || parsed <= 0 {
			c.JSON(http.StatusBadRequest, models.ErrorResponse{
				Error:   "Invalid limit parameter",
				Message: "limit must be a positive integer",
				Code:    http.StatusBadRequest,
			})
			return
		}
		limit = parsed
	}

	response, err := h.summonerService.GetMatchHistory(c.Request.Context(), puuid, region, start, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "Failed to fetch match history",
			Message: err.Error(),
			Code:    http.StatusInternalServerError,
		})
		return
	}

	c.JSON(http.StatusOK, response)
}

// GetSummonerStats handles summoner statistics requests
func (h *SummonerHandler) GetSummonerStats(c *gin.Context) {
	puuid := c.Param("puuid")
	if puuid == "" {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error: "PUUID is required",
			Code:  http.StatusBadRequest,
		})
		return
	}

	stats, err := h.summonerService.GetSummonerStats(c.Request.Context(), puuid)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "Failed to fetch summoner stats",
			Message: err.Error(),
			Code:    http.StatusInternalServerError,
		})
		return
	}

	c.JSON(http.StatusOK, stats)
}

// SearchSummoner handles POST /api/summoner/search — returns profile only.
func (h *SummonerHandler) SearchSummoner(c *gin.Context) {
	var req models.SearchRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "Invalid request body",
			Message: err.Error(),
			Code:    http.StatusBadRequest,
		})
		return
	}

	if err := h.validator.Struct(req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "Validation failed",
			Message: err.Error(),
			Code:    http.StatusBadRequest,
		})
		return
	}

	response, err := h.summonerService.GetSummonerProfile(c.Request.Context(), req.GameName, req.TagLine, req.Region)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "Failed to fetch summoner profile",
			Message: err.Error(),
			Code:    http.StatusInternalServerError,
		})
		return
	}

	c.JSON(http.StatusOK, response)
}

// GetRank handles GET /api/summoner/:puuid/rank
// Returns the latest rank snapshots from DB for any puuid (no live Riot API call).
func (h *SummonerHandler) GetRank(c *gin.Context) {
	puuid := c.Param("puuid")
	if puuid == "" {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error: "PUUID is required",
			Code:  http.StatusBadRequest,
		})
		return
	}

	entries, err := h.summonerService.GetCachedRank(c.Request.Context(), puuid)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "Failed to fetch rank",
			Message: err.Error(),
			Code:    http.StatusInternalServerError,
		})
		return
	}

	c.JSON(http.StatusOK, entries)
}

// GetRankHistory handles GET /api/summoner/:puuid/rank/history
// Query param: queueType (default: RANKED_SOLO_5x5)
// Returns all historical snapshots ordered oldest-first for charting.
func (h *SummonerHandler) GetRankHistory(c *gin.Context) {
	puuid := c.Param("puuid")
	if puuid == "" {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error: "PUUID is required",
			Code:  http.StatusBadRequest,
		})
		return
	}

	queueType := c.DefaultQuery("queueType", "RANKED_SOLO_5x5")

	snapshots, err := h.summonerService.GetRankHistory(c.Request.Context(), puuid, queueType)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "Failed to fetch rank history",
			Message: err.Error(),
			Code:    http.StatusInternalServerError,
		})
		return
	}

	c.JSON(http.StatusOK, snapshots)
}
