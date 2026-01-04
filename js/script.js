

var bookDataFromLocalStorage = [];
var bookLendDataFromLocalStorage =[];


var state="";


var stateOption={
    "add":"add",
    "update":"update"
}




$(function () {
    loadBookData();
    registerRegularComponent();


    //Kendo Window reference
    //初始化：Configuration
    //初始化後、在其他時間顛要控制 Kendo 物件：Methods、key data("kendoXXXX")
    //初始化時綁定 Kendo 的事件(Ex.當 Kendo Window 關閉時要做一些事情(Call function)：Events
    //https://www.telerik.com/kendo-jquery-ui/documentation/api/javascript/ui/window#configuration
    $("#book_detail_area").kendoWindow({
        width: "1200px",
        title: "新增書籍",
        visible: false,
        modal: true,
        actions: [
            "Close"
        ]
    }).data("kendoWindow").center();


    $("#book_record_area").kendoWindow({
        width: "700px",
        title: "借閱紀錄",
        visible: false,
        modal: true,
        actions: [
            "Close"
        ]
    }).data("kendoWindow").center();
   


    $("#btn_add_book").click(function (e) {
        e.preventDefault();
        state=stateOption.add;


        setStatusKeepRelation(state);


        $("#btn-save").css("display","");        
        $("#book_detail_area").data("kendoWindow").title("新增書籍");
        $("#book_detail_area").data("kendoWindow").open();
    });




    $("#btn_query").click(function (e) {
        e.preventDefault();
        queryBook();
    });


    $("#btn_clear").click(function (e) {
        e.preventDefault();


        clear();
        queryBook();
    });
        //TODO : 存檔前請作必填的檢查
        //低消：使用 if else ==>alert 提示訊息檢查
        //優  : 使用 kendo validator 檢查


  $("#btn-save").click(function (e) {
    e.preventDefault();


    // 定義 validator 
    var validator = $("#book_detail_area").kendoValidator().data("kendoValidator");


    // 執行驗證
    if (validator.validate()) {
        // 驗證通過，執行 switch case
        switch (state) {
            case "add":
                addBook();
                break;
            case "update":
                var id = $("#book_id_d").val();
                updateBook(id);
                break;
        }
    } else {
        // 驗證失敗，Kendo 會自動顯示紅色錯誤訊息
    }
});


    $("#book_grid").kendoGrid({
        dataSource: {
            data: bookDataFromLocalStorage,
            schema: {
                model: {
                    id:"BookId",
                    fields: {
                        BookId: { type: "int" },
                        BookClassName: { type: "string" },
                        BookName: { type: "string" },
                        BookBoughtDate: { type: "string" },
                        BookStatusName: { type: "string" },
                        BookKeeperCname: { type: "string" }
                    }
                }
            },
            pageSize: 20,
        },
        height: 550,
        sortable: true,
        pageable: {
            input: true,
            numeric: false
        },
        columns: [
            { field: "BookId", title: "書籍編號", width: "10%" },
            { field: "BookClassName", title: "圖書類別", width: "15%" },
            { field: "BookName", title: "書名", width: "30%" ,
              template: "<a style='cursor:pointer; color:blue' onclick='showBookForDetail(event,#:BookId #)'>#: BookName #</a>"
            },
            { field: "BookBoughtDate", title: "購書日期", width: "15%" },
            { field: "BookStatusName", title: "借閱狀態", width: "15%" },
            { field: "BookKeeperCname", title: "借閱人", width: "15%" },
            { command: { text: "借閱紀錄", click: showBookLendRecord }, title: " ", width: "120px" },
            { command: { text: "修改", click: showBookForUpdate }, title: " ", width: "100px" },
            { command: { text: "刪除", click: deleteBook }, title: " ", width: "100px" }
        ]


    });


    $("#book_record_grid").kendoGrid({
        dataSource: {
            data: [],
            schema: {
                model: {
                    fields: {
                        LendDate: { type: "string" },
                        BookKeeperId: { type: "string" },
                        BookKeeperEname: { type: "string" },
                        BookKeeperCname: { type: "string" }
                    }
                }
            },
            pageSize: 20,
        },
        height: 250,
        sortable: true,
        pageable: {
            input: true,
            numeric: false
        },
        columns: [
            { field: "LendDate", title: "借閱日期", width: "10%" },
            { field: "BookKeeperId", title: "借閱人編號", width: "10%" },
            { field: "BookKeeperEname", title: "借閱人英文姓名", width: "15%" },
            { field: "BookKeeperCname", title: "借閱人中文姓名", width: "15%" },
        ]
    });


})


/**
 * 初始化 localStorage 資料
 * 將 data 內的 book-data.js..bookData；book-lend-record.js..lendData 寫入 localStorage 作為"資料庫"使用
 */
function loadBookData() {
    bookDataFromLocalStorage = JSON.parse(localStorage.getItem("bookData"));
    if (bookDataFromLocalStorage == null) {
        bookDataFromLocalStorage = bookData;
        localStorage.setItem("bookData", JSON.stringify(bookDataFromLocalStorage));
    }


    bookLendDataFromLocalStorage = JSON.parse(localStorage.getItem("lendData"));
    if (bookLendDataFromLocalStorage == null) {
        bookLendDataFromLocalStorage = lendData;
        localStorage.setItem("lendData", JSON.stringify(bookLendDataFromLocalStorage));
    }
}
//TODO : 請完成遺漏的邏輯
//當使用者在下拉選單選擇不同書籍類別時，自動切換對應的書籍圖片
function onChange() {
    // 取得當前選取的類別值
    var selectedValue = this.value();
   
    // 如果有選值，就換成對應圖片 
    if(selectedValue === ""){
        $("#book_image_d").attr("src", "image/optional.jpg");
   }else{
          // 圖片放在 image 資料夾，且檔名就是類別 ID
        $("#book_image_d").attr("src", "image/" + selectedValue + ".jpg");
    }
}




/**
 * 新增書籍
 */
function addBook() {


    //TODO：請完成新增書籍的相關功能
    var grid=$("#book_grid").data("kendoGrid");


    // 計算新的 BookId
    var nextId = 1;
    if (bookDataFromLocalStorage && bookDataFromLocalStorage.length>0) {
        nextId = Math.max.apply(null, bookDataFromLocalStorage.map(b=>b.BookId)) + 1;
    }


    var bookClassId = $("#book_class_d").data("kendoDropDownList").value();
    var bookClassNameObj = (classData || []).find(c=>c.value==bookClassId);
    var bookClassName = bookClassNameObj ? bookClassNameObj.text : "";


    // 預設書籍狀態為 A（可以借出）
    var defaultStatusId = "A";
    var defaultStatusNameObj = (bookStatusData || []).find(s=>s.StatusId==defaultStatusId);
    var defaultStatusName = defaultStatusNameObj ? defaultStatusNameObj.StatusText : "可以借出";


    var bookKeeperId = $("#book_keeper_d").data("kendoDropDownList").value();
    var bookKeeperCname = bookKeeperId=="" ? "" : (memberData.find(m=>m.UserId==bookKeeperId) || {}).UserCname || "";


    // 如果預設狀態為可以借出(A)，不應該有借閱人
    if(defaultStatusId === "A"){
        bookKeeperId = "";
        bookKeeperCname = "";
    }


    var book = {
        "BookId": nextId,
        "BookName": $("#book_name_d").val(),
        "BookClassId": bookClassId,
        "BookClassName": bookClassName,
        "BookBoughtDate": kendo.toString($("#book_bought_date_d").data("kendoDatePicker").value(),"yyyy-MM-dd"),
        "BookStatusId": defaultStatusId,
        "BookStatusName": defaultStatusName,
        "BookKeeperId": bookKeeperId,
        "BookKeeperCname": bookKeeperCname,
        "BookKeeperEname": "",
        "BookAuthor": $("#book_author_d").val() || "",
        "BookPublisher": $("#book_publisher_d").val() || "",
        "BookNote": $("#book_note_d").val() || ""
    }


    // 將資料加入 localStorage 資料集合
    bookDataFromLocalStorage.push(book);
    localStorage.setItem("bookData", JSON.stringify(bookDataFromLocalStorage));


    // 更新 grid
    grid.dataSource.add(book);


    // 關閉 Window
    $("#book_detail_area").data("kendoWindow").close();
 }


 /**
  * 更新書籍
  * @param {} bookId
  */
function updateBook(bookId){
   
    //TODO：請完成更新書籍的相關功能
    if(!bookId || bookId=="9999"){
        bookId = $("#book_id_d").val();
    }


    var book = bookDataFromLocalStorage.find(m=>m.BookId==bookId);
    if(!book){
        alert("找不到要更新的書籍");
        return;
    }


    book.BookName = $("#book_name_d").val();
    var bookClassId = $("#book_class_d").data("kendoDropDownList").value();
    book.BookClassId = bookClassId;
    var cls = (classData || []).find(c=>c.value==bookClassId);
    book.BookClassName = cls ? cls.text : "";
    var boughtDateVal = $("#book_bought_date_d").data("kendoDatePicker").value();
    book.BookBoughtDate = boughtDateVal ? kendo.toString(boughtDateVal,"yyyy-MM-dd") : "";


    var bookStatusId = $("#book_status_d").data("kendoDropDownList").value();
    var statusObj = (bookStatusData || []).find(s=>s.StatusId==bookStatusId);
    book.BookStatusId = bookStatusId || "";
    book.BookStatusName = statusObj ? statusObj.StatusText : "";


    var bookKeeperId = $("#book_keeper_d").data("kendoDropDownList").value();
    var bookKeeperCname = bookKeeperId=="" ? "" : (memberData.find(m=>m.UserId==bookKeeperId) || {}).UserCname || "";


    book.BookKeeperId = bookKeeperId;
    book.BookKeeperCname = bookKeeperCname;
    book.BookKeeperEname = (memberData.find(m=>m.UserId==bookKeeperId) || {}).UserEname || "";


    book.BookAuthor = $("#book_author_d").val() || "";
    book.BookPublisher = $("#book_publisher_d").val() || "";
    book.BookNote = $("#book_note_d").val() || "";


    // localStorage
    localStorage.setItem("bookData", JSON.stringify(bookDataFromLocalStorage));


    var grid=$("#book_grid").data("kendoGrid");
    grid.dataSource.pushUpdate(book);


    // 若狀態為借出或預約等需要建立借閱紀錄 (假設 B 或 C)
    if(bookStatusId=="B" || bookStatusId=="C"){
        addBookLendRecord(book);
    }
   
    $("#book_detail_area").data("kendoWindow").close();


    clear();
 }
 //TODO：請完成新增借閱紀錄相關功能
 /**新增借閱紀錄 */
 function addBookLendRecord(book) {  
    var record = {
        "BookId": book.BookId, // 必須要有 BookId 才能關聯
        "BookKeeperId": book.BookKeeperId,
        "BookKeeperCname": book.BookKeeperCname,
        "BookKeeperEname": book.BookKeeperEname,
        "LendDate": kendo.toString(new Date(), "yyyy-MM-dd") // 借閱日期為當天
    };


    // 推入紀錄陣列並存檔
    bookLendDataFromLocalStorage.push(record);
    localStorage.setItem("lendData", JSON.stringify(bookLendDataFromLocalStorage));
}


 /**
  * 查詢
  */
function queryBook(){
   
    var grid=getBooGrid();
    var bookName = $("#book_name_q").val() || "";
    var bookClassId = $("#book_class_q").data("kendoDropDownList").value() || "";
    var bookKeeperId = $("#book_keeper_q").data("kendoDropDownList").value() || "";
    var bookStatusId = $("#book_status_q").data("kendoDropDownList").value() || "";


    var filtersCondition = [];
    if (bookName !== "") {
        filtersCondition.push({ field: "BookName", operator: "contains", value: bookName });
    }
    if (bookClassId !== "") {
        filtersCondition.push({ field: "BookClassId", operator: "eq", value: bookClassId });
    }
    if (bookKeeperId !== "") {
        filtersCondition.push({ field: "BookKeeperId", operator: "eq", value: bookKeeperId });
    }
    if (bookStatusId !== "") {
        filtersCondition.push({ field: "BookStatusId", operator: "eq", value: bookStatusId });
    }


    grid.dataSource.filter({
        logic: "and",
        filters:filtersCondition
    });
}


function deleteBook(e) {
   
    var grid = $("#book_grid").data("kendoGrid");    
    var row = grid.dataItem(e.target.closest("tr"));
   
    // 檢查書籍狀態：已借出(B)或已借出-未領(C)不可刪除
    if (row.BookStatusId === "B" || row.BookStatusId === "C") {
        alert("已借出的書籍不可刪除，請先確認是否歸還。");
        return;
    }
   
    // 從 grid 中移除
    grid.dataSource.remove(row);
   
    // 從 bookDataFromLocalStorage 中移除
    var idx = bookDataFromLocalStorage.findIndex(b => b.BookId === row.BookId);
    if (idx !== -1) {
        bookDataFromLocalStorage.splice(idx, 1);
    }
   
    // 寫回 localStorage
    localStorage.setItem("bookData", JSON.stringify(bookDataFromLocalStorage));
   
    alert("刪除成功");


}


/**
 * 顯示圖書編輯畫面
 * @param {} e
 */
function showBookForUpdate(e) {
    e.preventDefault();


    state=stateOption.update;
    $("#book_detail_area").data("kendoWindow").title("修改書籍");
    $("#btn-save").css("display","");


    var grid = getBooGrid();
    var bookId = grid.dataItem(e.target.closest("tr")).BookId;


    bindBook(bookId);
   
    setStatusKeepRelation();
    $("#book_detail_area").data("kendoWindow").open();
}


/**
 * 顯示圖書明細畫面
 * @param {} e
 * @param {*} bookId
 */
function showBookForDetail(e,bookId) {
    e.preventDefault();
    //TODO : 請補齊未完成的功能
    // 設定彈出視窗標題
    $("#book_detail_area").data("kendoWindow").title("書籍明細");


    // 只能讀取模式設定
    state = "";
    $("#btn-save").css("display","none");


    // 綁定並顯示資料
    bindBook(bookId);


    // 停用輸入欄位與 Kendo 控制項，保留欄位顯示
    try {
        $("#book_name_d, #book_author_d, #book_publisher_d, #book_note_d").prop('disabled', true);
        //  停用 Kendo DropDownList (圖書類別)
        var ddlClass = $("#book_class_d").data("kendoDropDownList");
        if (ddlClass) ddlClass.enable(false);
        //  停用 Kendo DatePicker (購買日期)
        var dp = $("#book_bought_date_d").data("kendoDatePicker");
        if (dp) dp.enable(false);
         //  停用 Kendo DropDownList (借閱狀態)
        var ddlStatus = $("#book_status_d").data("kendoDropDownList");
        if (ddlStatus) ddlStatus.enable(false);
        //  停用 Kendo DropDownList (借閱人)
        var ddlKeeper = $("#book_keeper_d").data("kendoDropDownList");
        if (ddlKeeper) ddlKeeper.enable(false);
    } catch (err) {}
       // 捕捉可能因 Kendo 元件未初始化而導致的錯誤


    // 顯示明細視窗
    $("#book_detail_area").data("kendoWindow").open();


}




/**
 * 繫結圖書資料
 * @param {*} bookId
 */
function bindBook(bookId){
// 1. 根據傳入的 bookId，從儲存書籍的陣列中找到該本書的完整資料物件 // 
    var book = bookDataFromLocalStorage.find(m => m.BookId == bookId);
    $("#book_id_d").val(bookId);// 填寫書籍 ID
    $("#book_name_d").val(book.BookName);// 填寫書名
    $("#book_author_d").val(book.BookAuthor);// 填寫作者
    $("#book_publisher_d").val(book.BookPublisher);// 填寫出版社
    //TODO : 完成尚未完成的程式碼
    $("#book_note_d").val(book.BookNote);// 填寫書籍備註


    // 圖書類別
    try{
  // 嘗試取得 Kendo DropDownList 的元件實例
        var ddlClass = $("#book_class_d").data("kendoDropDownList");
        if (ddlClass) ddlClass.value(book.BookClassId);
            // 如果成功取得 Kendo 元件，使用 Kendo 的方法設定值
        else $("#book_class_d").val(book.BookClassId);
            // 如果不是 Kendo 元件（例如網頁還沒初始化或只是普通的 <select>），使用 jQuery 設定值
    }catch(e){} // 使用 try...catch 避免程式因為 Kendo 元件未初始化而中斷


    // 購買日期
    try{
        var dp = $("#book_bought_date_d").data("kendoDatePicker");
         // 檢查：1. 是否有 Kendo 元件？ 2. 資料中是否有日期值？
        if (dp && book.BookBoughtDate)
         // 如果資料中有日期字串，將它轉換成 JavaScript 的 Date 物件後，再設定給 Kendo 元件    
      dp.value(new Date(book.BookBoughtDate));
    }catch(e){}


    // 借閱狀態
    try{
        var ddlStatus = $("#book_status_d").data("kendoDropDownList");
        if (ddlStatus) ddlStatus.value(book.BookStatusId);
        else $("#book_status_d").val(book.BookStatusId);
    }catch(e){} //  處理借閱狀態 (BookStatus) 的下拉選單


    // 借閱人
    try{
        var ddlKeeper = $("#book_keeper_d").data("kendoDropDownList");
        if (ddlKeeper) ddlKeeper.value(book.BookKeeperId);
        else $("#book_keeper_d").val(book.BookKeeperId);
    }catch(e){} //  處理借閱人 (BookKeeper) 的下拉選單


    // 圖片
    var imgSrc = book.BookClassId ? ("image/" + book.BookClassId + ".jpg") : "image/optional.jpg";
    $("#book_image_d").attr("src", imgSrc);


    // 根據狀態顯示/隱藏借閱人欄位
    setStatusKeepRelation();
}


//TODO : 請補齊未完成的功能
//顯示某本書籍的所有借閱歷史紀錄
function showBookLendRecord(e) {
    // 取得書籍表格表格
    var grid = getBooGrid();
    //取得用戶所點擊的書籍資料
    var dataItem=grid.dataItem(e.target.closest("tr"))
    //提取書籍ID
    var bookId = dataItem.BookId;
    //篩選所選書及的借閱紀錄
    var bookLendRecordData = bookLendDataFromLocalStorage.filter(m => m.BookId == bookId);
   
    //更新借閱紀錄表格的數據 ，如果Grid數據存在，則更新數據；如果不存在，跳過更新，才不會無法提取資料
    var recordGrid = $("#book_record_grid").data("kendoGrid");
    if (recordGrid) {
        recordGrid.dataSource.data(bookLendRecordData);
    }
    //打開借閱紀錄的頁面        
    $("#book_record_area").data("kendoWindow").title(dataItem.BookName).open();


}
/**
 * 清畫面
 * @param {*} area
 */
//TODO : 請補齊未完成的功能
function clear(area) {
    // 清除查詢欄位
    $("#book_name_q").val("");
    $("#book_class_q").data("kendoDropDownList").value("");
    $("#book_keeper_q").data("kendoDropDownList").value("");
    $("#book_status_q").data("kendoDropDownList").value("");
   
    // 清除編輯欄位
    $("#book_id_d").val("");
    $("#book_name_d").val("");
    $("#book_author_d").val("");
    $("#book_publisher_d").val("");
    $("#book_note_d").val("");
   
    // 清除Kendo控制項(下拉選單)的資料，將其還原成預設空白選項	
    $("#book_class_d").data("kendoDropDownList").value("");
    $("#book_bought_date_d").data("kendoDatePicker").value(new Date());
    $("#book_status_d").data("kendoDropDownList").value("");
    $("#book_keeper_d").data("kendoDropDownList").value("");
    }
   
/**
 * 設定借閱狀態與借閱人關聯
 */
//TODO : 請補齊借閱人與借閱狀態相關邏輯
// * 控制借閱人欄位是否顯示、是否啟用、是否必填

function setStatusKeepRelation() {
    // 1. 取得目前選取的狀態 ID
    var bookStatusId = $("#book_status_d").data("kendoDropDownList").value();


    // 2. 判斷邏輯
    // 假設 已借出 已借出-未領 是需要借閱人的狀態
    if (bookStatusId == "B" || bookStatusId == "C") {
       
        // --- 狀態：已借出 ---
        // 顯示欄位容器
        $("#book_keeper_d_col").show();
       
        // 啟用下拉選單
        $("#book_keeper_d").data("kendoDropDownList").enable(true);
       
        // 設定為「必填」        
        $("#book_keeper_d").prop("required", true);


    } else {
       
        // --- 狀態：可以借出 / 不可借出 ---
        // 清空選取值 
        $("#book_keeper_d").data("kendoDropDownList").value("");
       
        // 隱藏欄位容器 
        $("#book_keeper_d_col").hide(); 
       
        //關鍵：設定為「非必填」 (這樣空值才能通過驗證)
        $("#book_keeper_d").prop("required", false);
    }
}


 /**
  * 生成畫面所需的 Kendo 控制項
  */
function registerRegularComponent(){
    $("#book_class_q").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: classData,
        optionLabel: "請選擇",
        index: 0
    });


    $("#book_class_d").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: classData,
        optionLabel: "請選擇",
        index: 0,
        change: onChange
    });


    $("#book_keeper_q").kendoDropDownList({
        dataTextField: "UserCname",
        dataValueField: "UserId",
        dataSource: memberData,
        optionLabel: "請選擇",
        index: 0
    });


    $("#book_keeper_d").kendoDropDownList({
        dataTextField: "UserCname",
        dataValueField: "UserId",
        dataSource: memberData,
        optionLabel: "請選擇",
        index: 0
    });


    $("#book_status_q").kendoDropDownList({
        dataTextField: "StatusText",
        dataValueField: "StatusId",
        dataSource: bookStatusData,
        optionLabel: "請選擇",
        index: 0
    });


    $("#book_status_d").kendoDropDownList({
        dataTextField: "StatusText",
        dataValueField: "StatusId",
        dataSource: bookStatusData,
        optionLabel: "請選擇",
        change:setStatusKeepRelation,
        index: 0
    });




    $("#book_bought_date_d").kendoDatePicker({
        value: new Date()
    });
}


/**
 * 取得畫面上的 BookGrid
 * @returns
 */
function getBooGrid(){
    return $("#book_grid").data("kendoGrid");
}
