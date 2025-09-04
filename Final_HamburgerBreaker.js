$(function() {

	const levels = [
	  { name: "easy", toppingCount: 3, burgersToNext: 3, 
	  	time: 91, speed: 360, ballRadius: 11 },
	  { name: "normal", toppingCount: 4, burgersToNext: 4, 
	  	time: 121, speed: 600, ballRadius: 11 },
	  { name: "hard", toppingCount: 5, burgersToNext: 5, 
	  	time: 121, speed: 800, ballRadius: 11 }
	];

	let levelIndex = 0; // 현재 난이도 인덱스
	let completeBurgerCount = 0; // 현재 난이도에서 만든 햄버거 수
	let currentDemand = null;

	// === 대사 목록 ===
  const introLines = [
	  {
	    text: "그 여름, 나는 아버지의 햄버거 가게에서 방학을 보냈다.",
	    image: "img/intro/intro1.png"
	  },
	  {
	    text: "아버지는 신기하게, 벽돌 속의 재료로 햄버거를 만들었다.",
	    image: "img/intro/intro2.png"
	  },
	  {
	    text: "“벽돌 속에 재료를 숨겨둔 건, 내가 나만의 방식으로 만든 저장법이란다.",
	    image: "img/intro/intro3.png"
	  },
	  {
	    text: "정해진 순서 없이 얻어지는 재료야말로, 진짜 요리사의 감각을 시험하지.”",
	    image: "img/intro/intro4.png"
	  },
	  {
	    text: "아버지는 나에게 말씀하셨다.",
	    image: "img/intro/intro5.png"
	  },
	  {
	    text: "“이젠 내가 늙어서 더는 햄버거를 만들 수 없구나.",
	    image: "img/intro/intro5.png"
	  },
	  {
	    text: "대신 네가 주문을 받아보겠니?”",
	    image: "img/intro/intro5.png"
	  }
	];

	let endingIndex = 0;
	// === 엔딩 대사 목록 ===
	const endingLines = [
	  {
	    text: "그 여름 이후, 나는 매일 벽돌을 깨며 햄버거를 만들었다.",
	    image: "img/ending/ending1.png"
	  },
	  {
	    text: "손님들도 점점 많아졌다. 아버지가 남긴 레시피는... 역시 대단했다.",
	    image: "img/ending/ending2.png"
	  },
	  {
	    text: "“나도 벽돌 햄버거 만들어볼래!”",
	    image: "img/ending/ending3.png"
	  },
	  {
	    text: "“그럼 벽돌을 깨는 법부터 배워야겠는걸?”",
	    image: "img/ending/ending3.png"
	  },
	  {
	    text: "이제 이 가게는 우리 모두의 가게가 되었다.",
	    image: "img/ending/ending4.png"
	  },
	  {
	    text: "",
	    image: "img/ending/clear.png"
	  }
	];

  // === 손님 요구사항 정의 ===
  const customerDemands = [
    {
      type: "no_cheese",
      description: "제가 다이어트 중이긴 한데… 그냥 치즈 하나만 빼줘요!",
      successMessage: "완벽해요! 치즈가 없어서 산뜻하네요.",
      failMessage: "치즈가 들어갔잖아요! 속이 느끼해요!",
      validate: (toppings) => !toppings.includes("cheese"),
      score: (base, toppings) => toppings.includes("cheese") ? base / 2 : base * 2
    },
    {
      type: "extra_pickle",
      description: "나 애기 아니거든? 피클 잔뜩 넣어줘요!",
      successMessage: "와우! 피클이 아주 풍성하군요!",
      failMessage: "피클이 적네요... 아쉽군요.",
      validate: (toppings) => toppings.includes("pickle"),
      score: (base, toppings) => {
        const count = toppings.filter(t => t === "pickle").length;
        return count === 0 ? base / 2 : base * (1.2 ** count);
      }
    },
    {
      type: "extra_patty_cheese",
      description: "치즈랑 고기를 똑같이 넣어서 엄청난 햄버거 하나 만들어줘요",
      successMessage: "치즈와 고기의 조화가 예술이에요!",
      failMessage: "고기랑 치즈가 균형을 안 맞췄네요.",
      validate: (toppings) => {
        const cheese = toppings.filter(t => t === "cheese").length;
        const patty = toppings.filter(t => ["beef", "chicken", "ham", "bacon"].includes(t)).length;
        return Math.min(cheese, patty) > 0;
      },
      score: (base, toppings) => {
        const cheese = toppings.filter(t => t === "cheese").length;
        const patty = toppings.filter(t => ["beef", "chicken", "ham", "bacon"].includes(t)).length;
        const pair = Math.min(cheese, patty);
        return pair === 0 ? base / 2 : base * (1.5 ** pair);
      }
    },
    {
      type: "must_bacon",
      description: "아~ 옛날 생각난다. 그때 그 바삭한 베이컨… 잊을 수 없지.",
      successMessage: "바삭한 베이컨 덕분에 완벽하네요!",
      failMessage: "베이컨 없으면 아쉽죠.",
      validate: (toppings) => toppings.includes("bacon"),
      score: (base, toppings) => {
        const count = toppings.filter(t => t === "bacon").length;
        return count === 0 ? base / 2 : base * (1.2 ** count);
      }
    },
    {
      type: "perfect_balance",
      description: "내 햄버거는 예술이어야 해. 완벽한 균형, 알지?",
      successMessage: "재료의 균형이 완벽해요! 진정한 요리사네요.",
      failMessage: "재료가 너무 고르지 않아요!",
      validate: (toppings) => new Set(toppings).size === toppings.length,
      score: (base, toppings) => base * (1.4 ** new Set(toppings).size)
    },
    {
      type: "none",
      description: "아무 햄버거나 주세요!",
      successMessage: "맛있네요! 잘 먹었어요.",
      failMessage: "사실 실패할 조건도 없었답니다!",
      validate: (toppings) => true,
      score: (base, toppings) => base
    }
  ];
  // 요구사항 손님 할당
	let customerDemands_assign = [0, 2, 4];
	let assignCount = 0;

	function getRandomDemand(){
		const limit = customerDemands_assign[levelIndex];

		if(assignCount < limit){
			const useDemand = Math.random() < 0.8;
			if(useDemand){
				assignCount++;
				// 요구사항 손님 배열에서 'none'이 아닌 손님 랜덤으로 할당
				const realDemands = customerDemands.filter(d => d.type !== "none");
      	if(realDemands.length > 0){
      		return realDemands[Math.floor(Math.random() * realDemands.length)];
      	}
			}
		}
		const noDemands = customerDemands.find(d => d.type == "none");
		if(noDemands){
			return noDemands;
		}
	}
	//토핑 총 17개
	const toppings = ["beef", "cheese", "tomato", "lettuce", 
		"add_bun", "bacon", "chicken", "egg", 
		"ham", "hashbrowns", "jalapeno", "kecap", 
		"mushroom", "mayo", "mustard", "onion", "pickle"];

	const pattyTypes = ["beef", "chicken", "ham", "bacon"];

	const toppingHeight = {
	  beef: 10, cheese: 10, tomato: 10, 
	  lettuce: 5, add_bun: 10, bacon: 5,
	  chicken: 10, egg: 12, ham: 10, 
	  hashbrowns: 10, jalapeno: 5, kecap: 5, 
	  mushroom: 10, mayo: 5, mustard: 5, onion: 5, pickle: 5
	};

	const toppingPrices = {
	  beef: 800, chicken: 800,
	  hashbrowns: 700, bacon: 700, egg: 700,
	  cheese: 500, ham: 500, pickle: 500,
	  onion: 300, tomato: 300, mushroom: 300,
	  kecap: 200, mayo: 200, mustard: 200,add_bun: 200,lettuce: 200, jalapeno: 200
  }

  function startGamePlay() {
    angle = 270 + Math.floor(Math.random() * 60 - 30);
    ballX = 250;
    ballY = 550;
    angle = (angle / 180) * Math.PI;
    set_bricks();
    draw();

		draw_bottom_bun();

    calc_timer = setInterval(calculate, 1000 / 60);
    time_timer = setInterval(timecheck, 1000);
  }

  function draw_bottom_bun() {
		let bunimg = document.createElement('img');
  	bunimg.src = "img/burger/bottom.png";
  	bunimg.alt = "bottom.png";
  	bunimg.className = 'topping';
  	bunimg.style.bottom = "10px";
  	toppingY = 35;
  	document.getElementById("hamburger").appendChild(bunimg);
	}

	// 손님 이미지 배열
	let customers = ["img/person/person1.png", "img/person/person2.png","img/person/person3.png","img/person/person4.png"];
	// 요구사항 화면 출력
	function updateCustomerUI(demand) {
	  $("#customer_image").attr("src", customers[Math.floor(Math.random() * customers.length)]); // 손님 이미지
	  $("#customer_face").attr({"src": "img/person/happy.png"}); // 손님 표정
	  $("#bubble_text p").text(demand.description);     // 요구 텍스트
	}

  // 손님 요구사항 랜덤하게 배정하는 기능 추가
  function stage_start() {
  	if (Math.floor(completeBurgerCount / 10) == 0) {
      $("#currentBurgerNumImg_ten").hide();
    } else {
      $("#currentBurgerNumImg_ten").show();
    }

    $("#currentBurgerNumImg_ten").attr({"src": "img/button/number_"+ Math.floor(completeBurgerCount / 10)+".png"});
    $("#currentBurgerNumImg_one").attr({"src": "img/button/number_"+completeBurgerCount % 10+".png"});
    $("#curruntBurgerNumImg").attr({"src": "img/button/number_"+completeBurgerCount+".png"});
    
    $("#hamburger").css("left", "0px"); // 애니메이션 초기화
    $("#hamburger").empty();
    $("#scoreSpan").text(totalScore);
    timecheck();
    stageScore = 0;
    currentToppings = [];

    // 손님 요구사항 랜덤 배정
    currentDemand = getRandomDemand();
		updateCustomerUI(currentDemand);

		startGamePlay();
	}

  function showMessagePopup(message, onClose) {
  	$("#message-text").text(message);
	  $("#message-overlay").show();
	  $("#message-popup").show();

	  $("#message-ok-button").off("click").on("click", function () {
	  	// 애니메이션 진행되는 동안 비활성화했던 pause 버튼 다시 활성화
	  	$("#img_pause").click(function() {
				bgm.pause();
				clearInterval(calc_timer);
				clearInterval(time_timer);
				$("div#pause_menu").show();
			});
			$("#img_pause").css("opacity", 1);
			$("#img_pause").css("pointer-events", "auto");

	    $("#message-popup").hide();
	    $("#message-overlay").hide();
	    if (onClose) onClose();
	  });
	}

  // 요구사항 충족 여부에 따른 점수 구현 
  function completeHamburger() {
	  let baseScore = currentToppings.reduce((sum, t) => sum + (toppingPrices[t] || 0), 0);
	  let message = "";
	  let success = currentDemand.validate(currentToppings);

	  if (success) {
	    message = currentDemand.successMessage;
	  } else {
	    message = currentDemand.failMessage;
	    $("#customer_face").attr({"src": "img/person/angry.png"}); // 손님 표정 변화
	  }

	  stageScore = Math.floor(currentDemand.score(baseScore, currentToppings));
	  totalScore += stageScore;
	  currentToppings = [];
	  completeBurgerCount++;

	  showMessagePopup(message, () => {
    currentDemand = getRandomDemand();
    updateCustomerUI(currentDemand);
    set_bricks();
    stage_start();
  	});
	}

  // 인트로 텍스트, 이미지를 화면에 출력하는 함수
	function showIntroLine() {
	  $("#intro_text").text(introLines[introIndex].text);
	  
	  const imageElement = document.getElementById("intro_image");
	  if (imageElement && introLines[introIndex].image) {
	    imageElement.src = introLines[introIndex].image;
	    imageElement.style.display = "block";
	  } else {
	     imageElement.style.display = "none";
	   }

	  $("#intro_next_button").show();
	}

	// 수집한 토핑의 이미지를 피자 위에 추가하는 함수
	function addToppingImage(name) {
 		const img = document.createElement('img');
  	img.src = "img/burger/" + name + ".png";
  	img.className = 'topping';
  	img.style.bottom = toppingY + "px";
  	toppingY = toppingY + toppingHeight[name];
  	document.getElementById("hamburger").appendChild(img);
	}

	// 엔딩 텍스트, 이미지를 화면에 출력하는 함수
	function showEndingLine() {
	  $("#ending_text").text(endingLines[endingIndex].text);

	  const imageElement = document.getElementById("ending_image");
	  if (imageElement && endingLines[endingIndex].image) {
	    imageElement.src = endingLines[endingIndex].image;
	    imageElement.style.display = "block";
	  } else {
	    imageElement.style.display = "none";
	  }

	  $("#ending_dialogue_block").show();
	}

	// 엔딩 불러오는 함수
	function showEndingScreen() {
		isGameActive = false;
	  $(".container").hide(); // 게임 화면 숨기기
	  $("#ending_screen").show();
	  endingIndex = 0;
	  bgm.pause();
	  showEndingLine();
	}

	// 엔딩의 다음 버튼 이벤트
	$("#ending_next_button").click(function () {
	  endingIndex++;
	  if (endingIndex < endingLines.length) {
	    showEndingLine();
	    if (endingIndex === endingLines.length - 1) {
	    	// @@ 랭킹버튼 수정
	      $("#ending_next_button img").attr("src", "img/button/button_ranking.png")
        .css({                                       
      		width: "200px",
      		height: "auto" 
    		});
    		$("#ending_next_button").css({margin: "0"});
    		// @@ 랭킹버튼 수정
	    }
	  } else {
	    $("#ending_screen").hide();
	     $(".container").show(); // 다시 게임 화면
	    game_over(true); // 성공 엔딩으로 종료 처리
	  }
	});

  let introIndex = 0;

  // === 인트로 ===
  $("#intro_next_button").hide();
  $("#intro_dialogue_block").hide();

  $("#intro_start_button").click(function () {
    $("#intro_logo_block").hide();
    $("#intro_dialogue_block").show();
    showIntroLine();
  });

  $("#skip_intro_button").click(function () {
	  $("#intro_screen").hide();    // 인트로 숨김
	  $(".container").show();      // 게임 화면 표시
	  introIndex = introLines.length;  // 상태 정리 (필수 아님, 안 해도 됨)
	});

  $("#intro_next_button").click(function () {
    introIndex++;
    if (introIndex < introLines.length) {
      showIntroLine();
      if (introIndex === introLines.length - 1) {
        $("#intro_next_button img").attr("src", "img/button/button_start.png")
        .css({                                       // 크기 조정
      		width: "200px",
      		height: "auto" 
    		});
    		$("#intro_next_button").css({margin: "0"});
      }
    } else {
      $("#intro_screen").hide();
      $(".container").show();
    }
  });

	$("#start_button").click(function() {
		$("div.main_page").hide();
		$("div#level_select").show();
	});

// @@ 난이도 별 설명하면 뜨고 3초 뒤 게임시작
$("#level_easy").click(function() {
	levelIndex = 0;
	$("div#level_select").hide();

	$("#level_info img").hide();
	$("#level_info_easy").show();
	$("#level_info").show();

	setTimeout(function() {
		$("#level_info").hide();
		$("div#game_page").show();
		game_load();
	}, 3000);
});


$("#level_normal").click(function() {
	levelIndex = 1;
	$("div#level_select").hide();
	
	$("#level_info img").hide();
	$("#level_info_normal").show();
	$("#level_info").show();

	setTimeout(function() {
		$("#level_info").hide();
		$("div#game_page").show();
		game_load();
	}, 3000);
});

$("#level_hard").click(function() {
	levelIndex = 2;
	$("div#level_select").hide();
	
	$("#level_info img").hide();
	$("#level_info_hard").show();
	$("#level_info").show();

	setTimeout(function() {
		$("#level_info").hide();
		$("div#game_page").show();
		game_load();
	}, 3000);
});
// @@ 난이도 별 설명하면 뜨고 3초 뒤 게임시작

	$("#back").click(function() {
		$("div.main_page").show();
		$("div#level_select").hide();
	});

	$("#option_button").click(function() {
		$("div.main_page").hide();
		$("div#option_menu").show();
	});

	// help 버튼
	let helpImgIndex = 0;

	$("#help_button").click(function() {
		helpImgIndex = 1;
		update_helpImage();
		$("div.main_page").hide();
		$("div#help_menu").show();
	});

	function update_helpImage() {
		let imgStr = "img/background/help" + helpImgIndex + ".png";
		//$("#help_image").src = imgStr;
		$("#help_menu").css({"background-image": "url("+imgStr+")"});
	}

	// @@ help마지막에 next버튼 숨김
$("#help_next_button").click(function(event) {
	helpImgIndex += 1;
	update_helpImage();;
	if (helpImgIndex == 6) {
		$("#help_next_button").hide();
	}

});

$("#help_close_button").click(function(event) {
	close_helpImage();
	$("#help_next_button").show();
});
// @@ help마지막에 next버튼 숨김

	function close_helpImage() {
		$("div#help_menu").hide();
		$("div.main_page").show();
	}

  let bgm = new Audio("bgm_0.mp3");
  let MusicVolume = 50;
  bgm.volume = MusicVolume/100;

   $("#music_select_0").click(function() {
      bgm.pause();
      bgm = new Audio("bgm_0.mp3");
      bgm.play();
   });

   $("#music_select_1").click(function() {
      bgm.pause();
      bgm = new Audio("bgm_1.mp3");
      bgm.play();
   });

   $("#music_select_2").click(function() {
      bgm.pause();
      bgm = new Audio("bgm_2.mp3");
      bgm.play();
   });

   $("#close_option").click(function() {
      $("div#option_menu").hide();
      $("div.main_page").show();
      bgm.pause();
   });

   const slider = document.getElementById("volumeSlider");

   slider.addEventListener("input", function () {
     MusicVolume = parseInt(slider.value);
     bgm.volume = MusicVolume/100;
     // volumeText.textContent = MusicVolume;
   });

	let	context = document.getElementById("game_canvas").getContext("2d");
	let ballRadius;
	let ballX;
	let ballY;
	let dX;
	let dY;
	let speed;
	let angle;
	let EnemHP;
	let MonsterX = 150;
	let MonsterY = 25;

	let paddleX;
	let paddleY = 545;

	let mouseX;

	let calc_timer;
	let time_timer;

	const brickRowCount = 8;
	const brickColumnCount = 8;
	const brickWidth = 60;
	const brickHeight = 30;
	const brickPadding = 2;
	const brickOffsetTop = 30;
	const brickOffsetLeft = 30;
	let bricks = [];

	let currentToppings = [];

	let time_left;

	let totalScore = 0;
	let stageScore = 0;
	// let current_stage = 0;

	// let bgm;

	// 게임을 처음 시작하거나 다시 시작할 때 초기화하는 함수
  function game_load() {
    const currLevel = levels[levelIndex];

    totalScore = 0;
    stageScore = 0;
    // current_stage = 0;
    completeBurgerCount = 0;

    time_left = levels[levelIndex].time;  // 최초 실행 시 시간 초기화

    // !@#$
    bgm.currentTime = 0.0;
    bgm.loop = true;
    bgm.play();

    ballRadius = currLevel.ballRadius;
    speed = currLevel.speed;

    stage_start();
   }

	// 전체 벽돌에 대해 무작위로 토핑을 배정하는 함수
	function assignToppings() {
	  const totalBricks = brickRowCount * brickColumnCount;
	  const indices = Array.from({ length: totalBricks }, (_, i) => i);
	  const shuffled = indices.sort(() => 0.5 - Math.random());

	  let toppingMap = {};
	  // 모든 재료 기본 하나씩 배정
	  for (let i = 0; i < toppings.length; i++) {
	    toppingMap[shuffled[i]] = toppings[i];
	  }

	  let assigned = toppings.length;

	  // 요구 손님에 따라 해당 재료 추가 할당
	  if (currentDemand.type === "extra_pickle") {
    assignExtra(toppingMap, shuffled, assigned, "pickle", 3);
  	}

	  if (currentDemand.type === "extra_patty_cheese") {
	    assignExtra(toppingMap, shuffled, assigned, "cheese", 2);
	    const pattyTypes = ["beef", "chicken", "ham", "bacon"];
	    for (let i = 0; i < 2; i++) {
	      const patty = pattyTypes[Math.floor(Math.random() * pattyTypes.length)];
	      assignExtra(toppingMap, shuffled, assigned, patty, 1);
	    }
	  }

	  if (currentDemand.type === "must_bacon") {
	    assignExtra(toppingMap, shuffled, assigned, "bacon", 3);
	  }

	  if (currentDemand.type === "perfect_balance") {
	    const randomFive = toppings.sort(() => 0.5 - Math.random()).slice(0, 5);
	    randomFive.forEach(t => assignExtra(toppingMap, shuffled, assigned, t, 1));
	  }

	  return toppingMap;
	}

	function assignExtra(map, shuffled, startIndex, topping, count) {
  	let assignedExtraCount = 0;
  	let i = startIndex;
  	while (assignedExtraCount < count && i < shuffled.length) {
    	const idx = shuffled[i];
    	if (!map[idx]) { 
      	map[idx] = topping;
      	assignedExtraCount++;
    	}
    	i++;
  	}
	}

	// 벽돌 초기화
	// 벽돌 배열을 초기화하고 토핑을 포함해 설정하는 함수
	function set_bricks() {
		toppingAssignment = assignToppings(currentDemand);
		for (let c = 0; c < brickColumnCount; c++) {
	  	bricks[c] = [];
	  	for (let r = 0; r < brickRowCount; r++) {
	   	 const index = r * brickColumnCount + c;
	   	 const topping = toppingAssignment[index] || null;
	   	 bricks[c][r] = {
	   	   x: 0, y: 0, status: 1,
	   	   topping: topping,
	   	   color: topping ? "#ffcc80" : "#cccccc"
	   	 };
	  	}
		}
		for (let i = 0; i < bricks.length; i++) {
		}
	}

	// 매 프레임마다 공의 위치를 계산하는 메인 루프 함수
	function calculate() {
		clampcheck();
		dX = Math.cos(angle);
		dY = Math.sin(angle);
		ballX += (speed/60) * dX;
		ballY += (speed/60) * dY;
		draw();
	}

	// 공이 벽돌이나 패들, 벽과 충돌하는지 검사하는 함수
	function clampcheck() {
		border_check();
		paddle_check();
		for (let c = 0; c < brickRowCount; c++) {
	  	for (let r = 0; r < brickColumnCount; r++) {
	  		let brickX = 7 + r * 60;
	  		let brickY = 30 + c * 30
	  		if(object_check(brickX, brickY,brickX + 60,brickY + 30, r, c)) {
	  			break;
	  		}
	  	}
	  }
	}

	// 공이 화면 가장자리(좌우, 상단, 하단)와 충돌했는지 검사하는 함수
	function border_check() {
		// 좌우 벽면 충돌 조건 추가
		if (ballX < 0 + ballRadius && dX <= 0) {
			dX = -1 * dX;
			angle = Math.atan2(dY, dX);
		} else if (ballX > $("canvas").width() - ballRadius && dX >= 0) {
			dX = -1 * dX;
			angle = Math.atan2(dY, dX);
		}
			
		if (ballY < 0) {
			dY = -1 * dY;
			angle = Math.atan2(dY, dX);
		}

		if (ballY > $("canvas").height() - ballRadius) {
			// 새로운 로직: 시간 차감 + 공 재생성
	    time_left -= 4;
	    if (time_left <= 0) {
	    	time_left = 1;
	    	timecheck();
	    } else {
	      resetBall();
	    }
		}
	}

	function resetBall() {
		angle = 270 + Math.floor(Math.random() * 60 - 30);
	  ballX = 250;
	  ballY = 550;
	  angle = (angle / 180) * Math.PI;
	}

	// 공이 패들과 충돌했는지 검사하고 반사각을 조정하는 함수
  function paddle_check() {

    let padCenter = paddleX + 58;

    if (ballY + ballRadius > 545 && ((padCenter - 58 < ballX) && (ballX < padCenter + 58))) {
      if (dY >= 0) {
        dY = -1 * dY;   
        angle = Math.atan2(dY, dX);

        if ((padCenter - 58 < ballX) && (ballX < padCenter - 28)) {
          angle = angle - 0.5;
        }
        if ((padCenter + 28 < ballX) && (ballX < padCenter + 58)) {
          angle = angle + 0.5;
        }
            
        // 각도 정규화
        if (angle < -1 * Math.PI || angle > Math.PI) {
          angle = (2 * Math.PI + angle) % (2 * Math.PI);   
        }

        // 각도 좌우 30도로 보정
        if (((angle < -1 * Math.PI * 5 / 6) && (angle > -Math.PI)) ||
          ((angle > Math.PI / 2) && (angle < Math.PI))) {
          angle = -1 * Math.PI * 5 / 6;
        }
        else if ((angle > -1 * Math.PI / 6) && (angle <= Math.PI / 2)) {
          angle = -1 * Math.PI / 6;
        }
      }
    }
  }	

	// 값을 최소값과 최대값 사이로 제한하는 유틸 함수
	function clamp(value, min, max) {
		return Math.max(min, Math.min(value, max));
	}

	// 공과 벽돌이 충돌했는지 확인하고 토핑을 수집하는 함수
	function object_check(objX, objY, objX_Max, objY_Max, r, c) {
		let tf = false;
		const b = bricks[r][c];
		if (b.status === 1) {
			let closestX = clamp(ballX, objX, objX_Max);
			let closestY = clamp(ballY, objY, objY_Max);

			let distanceX = ballX - closestX;
			let distanceY = ballY - closestY;
			let distanceSquared = distanceX ** 2 + distanceY ** 2;

			if (distanceSquared < ballRadius ** 2) {
				
				if (Math.abs(distanceX) > Math.abs(distanceY)) {
					b.status = 0;
					tf = true;
	 				dX = -1 * dX;
	 				angle = Math.atan2(dY, dX);
	 				collectTopping(b.topping);
				}
				else {
					b.status = 0;
					tf = true;
	  			dY = -1 * dY;
	  			angle = Math.atan2(dY, dX);
					collectTopping(b.topping);
				}
			}
		}

		return tf;
	}

	// 공이 벽돌과 충돌할 때 토핑을 수집하는 함수
	function collectTopping(topping) {
	  if (topping != null && currentToppings.length < 5) {
	    currentToppings.push(topping);

	    // const slot = document.getElementById(`topping-slot-${currentToppings.length - 1}`);
	    // slot.textContent = topping;

	    addToppingImage(topping);

	    const currLevel = levels[levelIndex];
	    if (currentToppings.length === currLevel.toppingCount) {
	      clearInterval(calc_timer);
	      clearInterval(time_timer);

	      // pause 버튼 이벤트 잠시 삭제 - 버그 방지
	      // 햄버거가 손님에게 나가는 애니메이션이 진행되는 동안
	      // pause 버튼 비활성화 -> 팝업 끝나면 다시 활성화
		  	$("#img_pause").off("click");
		  	$("#img_pause").css("opacity", 0.5);       		 // 반투명 처리
				$("#img_pause").css("pointer-events", "none"); // 아예 클릭 불가로
	      // 햄버거 완성 시 애니메이션 구현 : js 콜백 함수
	      animateTopBun(() => {
				  animateBurger(() => {
				    completeHamburger();
				  });
				});;
	    }
	  }
	}

	// 재료 개수 얻었으면 윗빵 덮기
	function animateTopBun(callback) {
	  const topBun = document.createElement("img");
	  topBun.src = "img/burger/top.png";
	  topBun.alt = "top bun";
	  topBun.className = "topping";
	  topBun.style.bottom = toppingY + "px";
	  topBun.style.display = "none";

	  document.getElementById("hamburger").appendChild(topBun);

	  $(topBun).slideDown(500, function () {
	    // 빵 덮기 완료 후 0.5초 기다렸다가 callback 실행
	    setTimeout(() => {
	      if (typeof callback === "function") callback();
	    }, 500);
	  });
	}

	// 애니메이션 함수
	function animateBurger(callback) {
		// 전체 햄버거 div를 오른쪽으로 밀어내는 애니메이션
		$("#hamburger").animate({ left: "+=350px" }, 1200, "swing", function () {
		  if (typeof callback === "function") {
		    callback(); // 성공/실패 메시지 + 다음 흐름
		  }
		});
	}

	const bgImage = new Image();
	//bgImage.src = "background/game_screen.png";
	// 캔버스를 지우고 모든 게임 요소를 다시 그리는 함수
	function draw() {
		context.clearRect(0, 0, 495, 585);
		// context.drawImage(bgImage, 0, 0, 525, 700);
		drawBall();
		drawPaddle();
		drawBackground();
		drawBlock();
	}

	// 공을 캔버스에 그리는 함수
	function drawBall() {
		// context.beginPath();
		// context.arc(ballX, ballY, ballRadius, 0, 2.0 * Math.PI, true);
		// context.fillStyle = "yellow";
		// context.fill();
		const ballImg = new Image();
		ballImg.src = "img/block/ball.png";
		context.drawImage(ballImg, ballX - ballRadius, ballY - ballRadius);
	}

	// 패들을 캔버스에 그리는 함수
	function drawPaddle() {

		// context.fillStyle = "blue";
		// context.fillRect(paddleX, paddleY, 100, 10);

		const paddleImg = new Image();
		paddleImg.src = "img/block/paddle.png";
		context.drawImage(paddleImg, paddleX, paddleY)
	}

	// (빈 함수) 배경을 그리는 함수
	function drawBackground() {

	}

	// 벽돌을 캔버스에 그리는 함수
	function drawBlock() {

		for (let c = 0; c < brickRowCount; c++) {
	  	for (let r = 0; r < brickColumnCount; r++) {
	  		if (bricks[r][c].status === 1) {
	  			// context.fillStyle = bricks[r][c].color;
	  			// context.fillRect(40 + brickWidth * r + brickPadding * (r-1), 50 + brickHeight*c + brickPadding*(c-1),brickWidth,brickHeight);	
	  			let blockImg = new Image();
	  			if (bricks[r][c].topping != null) {
	  				blockImg.src = "img/block/block_" + bricks[r][c].topping + ".png";
	  			}
	  			else {
	  				blockImg.src = "img/block/block_basic.png";
	  			}
	  			context.drawImage(blockImg, 7 + r * 60, 30 + c * 30);
	  		}
	  	}
	  }
		
	}

	$("canvas").mousemove(function(event) {
		let canvasOffset = $(this).offset();
		mouseX = event.pageX - canvasOffset.left;
		
		paddleX = mouseX - (116 / 2);

		if (paddleX < 0) {
			paddleX = 0;
		}
		if (paddleX + 116 > $("canvas").width()) {
	  	paddleX = $("canvas").width() - 116;
		}

	});

	$("#img_pause").click(function() {
		bgm.pause();
		clearInterval(calc_timer);
		clearInterval(time_timer);
		$("div#pause_menu").show();
	});

	$("#resume_button").click(function() {
		bgm.play();
		$("div#pause_menu").hide();
		calc_timer = setInterval(calculate, 1000/60);
		time_timer = setInterval(timecheck, 1000);
	});

	$("#restart_button").click(function() {
		$("div#pause_menu").hide();
		game_load();
	});

	// @@ pause hint 활성화
	$("#hint_button").click(function() {
		$("div#pause_hint").show();
	});

	$("#pause_hint_close").click(function() {
		$("div#pause_hint").hide();
	});
	// @@ pause hint 활성화



	$("#main_button").click(function() {
		$("div#pause_menu").hide();
		$("div#game_page").hide();
		$("div.main_page").show();
	});

	// 남은 시간을 1초씩 줄이고 시간이 끝나면 게임 오버를 호출하는 함수
	function timecheck() {
	  time_left -= 1;

	  if (Math.floor(time_left / 100) == 0) {
	    $("#time_hunnit").hide();
	  } else {
	    $("#time_hunnit").show();
	  }

	  if (Math.floor(time_left / 100) == 0 && Math.floor((time_left % 100) / 10) == 0) {
	    $("#time_ten").hide();
	  } else {
	    $("#time_ten").show();
	  }

	  $("#time_hunnit").attr({ "src": "img/button/number_" + Math.floor(time_left / 100) + ".png" });
	  $("#time_ten").attr({ "src": "img/button/number_" + Math.floor((time_left % 100) / 10) + ".png" });
	  $("#time_one").attr({ "src": "img/button/number_" + time_left % 10 + ".png" });

	  if (time_left <= 0) {
	    clearInterval(calc_timer);
	    clearInterval(time_timer);

	    const currLevel = levels[levelIndex];
	    if (completeBurgerCount >= currLevel.burgersToNext) {
	      if (levelIndex < levels.length - 1) {
	      	// @@ 난이도 넘어갈때 설명화면 출력 수정 
	        showMessagePopup("다음 난이도로 넘어갑니다!", () => {

	        	levelIndex++;
  					completeBurgerCount = 0;
  					assignCount = 0;
  					time_left = levels[levelIndex].time;
  					speed = levels[levelIndex].speed;
  					ballRadius = levels[levelIndex].ballRadius;

  					// info 화면 설정
  					$("#level_info img").hide();
  					if (levelIndex === 1) {
    					$("#level_info_normal").show();
  					} else if (levelIndex === 2) {
    					$("#level_info_hard").show();
  					}
  					$("#level_info").show();

  					// 3초 후에 게임 시작
  					setTimeout(() => {
    					$("#level_info").hide();
    					stage_start();
  					}, 3000);
  					// @@ 난이도 넘어갈때 설명화면 출력 수정
	        });
	      } else {
	        showEndingScreen();
	      }
	    } else {
	      showMessagePopup("시간 초과! 버거 목표를 달성하지 못했습니다.", () => {
	        game_over(false);
	      });
	    }
	  }
	}

	let promptCallback = null;
	// 게임오버 팝업 열기
	function showGameOverPopup(message, isSuccess, onClose) {
	  const imgPath = isSuccess
	    ? "img/button/clear.png"
	    : "img/button/game_over.png";

	  $("#gameover-img").attr("src", imgPath);
	  $("#gameover-text").text(message);
	  $("#gameover-popup").show();

	  $("#gameover-ok-button").off("click").on("click", function () {
	  	// 애니메이션 진행되는 동안 비활성화했던 pause 버튼 다시 활성화
	  	$("#img_pause").click(function() {
				bgm.pause();
				clearInterval(calc_timer);
				clearInterval(time_timer);
				$("div#pause_menu").show();
			});
			$("#img_pause").css("opacity", 1);
			$("#img_pause").css("pointer-events", "auto");

	    $("#gameover-popup").hide();
	    if (onClose) onClose();
	  });
	}

	// 커스텀 프롬프트 열기
	function showCustomPrompt(callback) {
	  $("#prompt-input").val("");
	  $("#prompt-overlay").show();
	  $("#custom-prompt").show();
	  promptCallback = callback;
	}


	// 프롬프트 확인 누르면
	function submitPrompt() {
	  const value = $("#prompt-input").val().trim();
	  $("#prompt-overlay").hide();
	  $("#custom-prompt").hide();
	  if (promptCallback){
	  	promptCallback(value);
	  }
	}
	$("#prompt-confirm").click(function () {
	  submitPrompt();
	});

	// 게임 오버 처리를 하고 점수를 저장하는 함수
	function game_over(success = false) {
		bgm.pause();
		clearInterval(calc_timer);
		clearInterval(time_timer);

		const message = `점수: ${totalScore}원`;
	  
	  showGameOverPopup(message, success, () => {
	    save_score();
	  });
	}

	function save_score() {
	  const askForName = () => {
	    showCustomPrompt(function(name) {
	      if (!name) {
	      	//alert창을 띄울지 안띄우고 반복할지
	        //alert("닉네임을 반드시 입력해야 합니다!");
	        askForName(); // 다시 재귀 호출
	        return;
	      }

	      const newScore = { name, score: totalScore };
	      const existingrank = JSON.parse(localStorage.getItem("pizzaRanking") || "[]");
	      existingrank.push(newScore);
	      existingrank.sort((a, b) => b.score - a.score);
	      localStorage.setItem("pizzaRanking", JSON.stringify(existingrank));

	      // 순서 조정, 메인 -> 랭킹 페이지 변경)
	      $("#game_page").hide();
	      $("#ranking").show();
	      showRanking();
	    });
	  };

	  askForName(); // 최초 호출
	}
  
  // 메인화면 랭킹 버튼 함수
	$("#ranking_button").click(function(event) {
		$(".main_page").hide();
		$("#ranking").show();
	  showRanking();
	});

	//랭킹 표시 : 최대 6명까지만 나오게
	function showRanking() {
	  const rankList = document.getElementById('rank-list');
	  rankList.innerHTML = "";

	  //정렬된 상태의 랭킹을 가져옴
	  const ranking = JSON.parse(localStorage.getItem("pizzaRanking") || "[]");
	  
	  let Rank = ranking;
	  if (ranking.length >= 6) {
	  	Rank = ranking.slice(0, 6);	
	  }
	  Rank.forEach((entry, index) => {
	  	const li = document.createElement('li');
	  	
	    li.textContent = `${index + 1}등 ${entry.score}원 - ${entry.name}`;
	    rankList.appendChild(li);
	  });

	  // if (ranking.length >= 6) {
	  // 	let dotlist = document.createElement('li');
	  // 	dotlist.textContent = "...";
	  // 	rankList.appendChild(dotlist);
	  // }
	}

	//랭킹 초기화
	$("#removeRankButton").click(function(event) {
		localStorage.clear();
	  showRanking();
	});

	$("#closeRankingButton").click(function(event) {
		document.getElementById('ranking').style.display = 'none';
		$(".main_page").show();
	  //document.getElementById('popup-overlay').style.display = 'none';
	});

});